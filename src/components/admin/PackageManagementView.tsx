import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Edit3,
  Info,
  Loader2,
  Package,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { formatBdt } from '../../data/orderConfig';
import {
  ManagedPackage,
  createManagedPackage,
  deleteManagedPackage,
  seedDefaultPackagesToFirestore,
  setFeaturedPackageExclusive,
  subscribeAllPackagesAdmin,
  updateManagedPackage,
} from '../../services/siteConfigService';

interface PackageDraft {
  editingId: string | null;
  name: string;
  shortLabel: string;
  description: string;
  priceAmount: string;
  features: string[];
  imageUrl: string;
  enabled: boolean;
  featured: boolean;
  sortOrder: string;
}

const EMPTY_DRAFT = (nextOrder: number): PackageDraft => ({
  editingId: null,
  name: '',
  shortLabel: '',
  description: '',
  priceAmount: '3000',
  features: ['Branded Android App + Website', 'Member & Admin Modes Included'],
  imageUrl: '',
  enabled: true,
  featured: false,
  sortOrder: String(nextOrder),
});

export const PackageManagementView: React.FC = () => {
  const [packages, setPackages] = useState<ManagedPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState<PackageDraft>(() => EMPTY_DRAFT(0));
  const [newFeatureText, setNewFeatureText] = useState('');
  const [savingForm, setSavingForm] = useState(false);

  useEffect(() => {
    const unsub = subscribeAllPackagesAdmin(
      (list) => {
        setPackages(list);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const handleOpenCreate = () => {
    setDraft(EMPTY_DRAFT(packages.length));
    setNewFeatureText('');
    setShowForm(true);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleOpenEdit = (pkg: ManagedPackage) => {
    setDraft({
      editingId: pkg.id,
      name: pkg.name,
      shortLabel: pkg.shortLabel,
      description: pkg.description,
      priceAmount: String(pkg.priceAmount),
      features: pkg.features.length > 0 ? [...pkg.features] : [''],
      imageUrl: pkg.imageUrl,
      enabled: pkg.enabled,
      featured: pkg.featured,
      sortOrder: String(pkg.sortOrder),
    });
    setNewFeatureText('');
    setShowForm(true);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleAddFeature = () => {
    const clean = newFeatureText.trim();
    if (!clean || draft.features.length >= 20) return;
    setDraft((prev) => ({
      ...prev,
      features: [...prev.features, clean],
    }));
    setNewFeatureText('');
  };

  const handleRemoveFeature = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleUpdateFeatureItem = (index: number, value: string) => {
    setDraft((prev) => ({
      ...prev,
      features: prev.features.map((f, i) => (i === index ? value : f)),
    }));
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingForm) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const parsedPrice = Number(draft.priceAmount);
    if (!draft.name.trim() || draft.name.trim().length < 2) {
      setErrorMsg('Package name must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 100 || parsedPrice > 500000) {
      setErrorMsg('Price must be between ৳100 and ৳500,000.');
      return;
    }
    if (draft.imageUrl.trim() && !/^https:\/\//i.test(draft.imageUrl.trim())) {
      setErrorMsg('Package Image URL must start with https:// (or leave blank).');
      return;
    }

    const payload = {
      name: draft.name.trim(),
      shortLabel: draft.shortLabel.trim() || draft.name.trim().slice(0, 40),
      description:
        draft.description.trim() || 'Complete Apps Bazaar Ludo Game App + Website package.',
      priceAmount: Math.round(parsedPrice),
      features: draft.features.map((f) => f.trim()).filter(Boolean),
      imageUrl: draft.imageUrl.trim(),
      enabled: draft.enabled,
      featured: draft.featured,
      sortOrder: Math.max(0, Number(draft.sortOrder) || 0),
    };

    setSavingForm(true);
    try {
      let savedId = draft.editingId;
      if (draft.editingId) {
        await updateManagedPackage(draft.editingId, payload);
        setSuccessMsg(`Updated package "${payload.name}" in Firestore.`);
      } else {
        savedId = await createManagedPackage(payload);
        setSuccessMsg(`Created new package "${payload.name}" in Firestore.`);
      }

      if (payload.featured && savedId && packages.length > 0) {
        await setFeaturedPackageExclusive(
          savedId,
          packages.some((p) => p.id === savedId)
            ? packages
            : [...packages, { ...payload, id: savedId }]
        );
      }

      setShowForm(false);
    } catch {
      setErrorMsg('Could not save package to Firestore. Check inputs and try again.');
    } finally {
      setSavingForm(false);
    }
  };

  const handleToggleEnabled = async (pkg: ManagedPackage) => {
    setBusyId(pkg.id);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await updateManagedPackage(pkg.id, {
        ...pkg,
        enabled: !pkg.enabled,
      });
      setSuccessMsg(
        `"${pkg.name}" is now ${!pkg.enabled ? 'enabled' : 'disabled'} on the storefront.`
      );
    } catch {
      setErrorMsg('Failed to toggle package visibility.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSetFeatured = async (pkg: ManagedPackage) => {
    setBusyId(pkg.id);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await setFeaturedPackageExclusive(pkg.id, packages);
      setSuccessMsg(`"${pkg.name}" is now set as the Featured Package.`);
    } catch {
      setErrorMsg('Failed to update featured package.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (pkg: ManagedPackage) => {
    setBusyId(pkg.id);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deleteManagedPackage(pkg.id);
      setSuccessMsg(
        `Deleted "${pkg.name}". Existing customer orders retain their original purchase record.`
      );
    } catch {
      setErrorMsg('Failed to delete package.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedDefaults = async () => {
    if (seeding) return;
    setSeeding(true);
    setErrorMsg(null);
    try {
      await seedDefaultPackagesToFirestore();
      setSuccessMsg(
        'Initialized the 3 default Apps Bazaar packages in Cloud Firestore.'
      );
    } catch {
      setErrorMsg('Could not seed starter packages.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438]">
            Package Management
          </h2>
          <p className="mt-0.5 text-sm text-[#5A6285]">
            Add, edit, feature, enable, or remove storefront packages. Changes
            update public pricing cards and checkout automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-5 py-2.5 text-sm font-bold text-white glow-pink cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Package</span>
        </button>
      </div>

      {/* Historical Order Price Protection Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 text-xs sm:text-sm text-[#475569]">
        <Info className="w-4 h-4 text-[#0D1438] shrink-0 mt-0.5" />
        <p>
          <strong>Historical Order Integrity:</strong> Existing customer orders
          store an immutable snapshot of their package name and purchase price.
          Editing or deleting packages here only affects new orders.
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-bold text-red-800">
          {errorMsg}
        </div>
      )}

      {/* Add / Edit Package Form */}
      {showForm && (
        <form
          onSubmit={handleSavePackage}
          className="rounded-3xl bg-white border-2 border-[#E60067]/30 p-5 sm:p-7 space-y-5 shadow-[0_18px_42px_-24px_rgba(230,0,103,0.28)]"
        >
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#F5E6EE]">
            <h3 className="font-display text-lg font-extrabold text-[#0D1438]">
              {draft.editingId ? 'Edit Package' : 'Create New Package'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF0F7] text-[#E60067] hover:bg-[#FFE0F0] cursor-pointer"
              aria-label="Close package form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                Package Name <span className="text-[#E60067]">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={120}
                placeholder="e.g., Ludo Game App + Website (Starter)"
                value={draft.name}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                Short Label
              </label>
              <input
                type="text"
                maxLength={60}
                placeholder="e.g., Starter Package"
                value={draft.shortLabel}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, shortLabel: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                Package Price (BDT ৳) <span className="text-[#E60067]">*</span>
              </label>
              <input
                type="number"
                min={100}
                max={500000}
                required
                value={draft.priceAmount}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, priceAmount: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm font-bold text-[#0D1438] tabular-nums focus:border-[#E60067] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                Display Order (0 = first)
              </label>
              <input
                type="number"
                min={0}
                max={1000}
                value={draft.sortOrder}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, sortOrder: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] tabular-nums focus:border-[#E60067] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                Package Description <span className="text-[#E60067]">*</span>
              </label>
              <textarea
                rows={2}
                required
                maxLength={500}
                placeholder="Describe what customers receive in this package..."
                value={draft.description}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                Package Image URL (Optional HTTPS)
              </label>
              <input
                type="url"
                placeholder="https://example.com/package-cover.png"
                value={draft.imageUrl}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, imageUrl: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
              />
            </div>
          </div>

          {/* Dynamic Features List */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-[#0D1438]">
              Package Features ({draft.features.length}/20)
            </label>
            <div className="space-y-2">
              {draft.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={160}
                    value={feature}
                    onChange={(e) =>
                      handleUpdateFeatureItem(idx, e.target.value)
                    }
                    className="flex-1 rounded-xl border border-[#E5CEDC] px-3.5 py-2 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(idx)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                    aria-label="Remove feature"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={160}
                placeholder="Add a feature bullet..."
                value={newFeatureText}
                onChange={(e) => setNewFeatureText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                className="flex-1 rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] px-3.5 py-2 text-sm text-[#0D1438] focus:border-[#E60067] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D1438] bg-[#0D1438] px-4 py-2 text-xs font-bold text-white hover:bg-[#1A2557] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Feature</span>
              </button>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D1438] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, enabled: e.target.checked }))
                }
                className="h-4 w-4 accent-[#E60067]"
              />
              <span>Enabled on public website</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D1438] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, featured: e.target.checked }))
                }
                className="h-4 w-4 accent-[#E60067]"
              />
              <span>Set as Featured Package</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={savingForm}
              className="inline-flex items-center gap-2 rounded-full pink-cta-gradient px-6 py-3 text-sm font-bold text-white glow-pink disabled:opacity-60 cursor-pointer"
            >
              {savingForm ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>
                    {draft.editingId ? 'Save Package Changes' : 'Create Package'}
                  </span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-[#E5CEDC] bg-white px-5 py-3 text-sm font-bold text-[#0D1438] hover:bg-[#FFF5FA] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Package Cards List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-60 rounded-2xl bg-white border border-[#EFE0E9] animate-pulse"
            />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#EFE0E9] p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F7] text-[#E60067]">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-[#0D1438]">
              No Custom Packages Saved in Firestore Yet
            </h3>
            <p className="mt-1 text-sm text-[#5E6588] max-w-md mx-auto">
              Your storefront currently displays the 3 starter default packages.
              Import them into Firestore to edit prices, features, or add new
              packages.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDefaults}
              className="inline-flex items-center gap-2 rounded-full pink-cta-gradient px-6 py-3 text-sm font-bold text-white glow-pink cursor-pointer disabled:opacity-60"
            >
              {seeding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Importing...</span>
                </>
              ) : (
                <>
                  <Package className="w-4 h-4" />
                  <span>Initialize Default Packages in Firestore</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-full border border-[#0D1438] bg-white px-5 py-3 text-sm font-bold text-[#0D1438] hover:bg-[#FFF5FA] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Custom Package</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {packages.map((pkg) => {
            const isBusy = busyId === pkg.id;
            return (
              <article
                key={pkg.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  pkg.featured
                    ? 'bg-[#FFF5FA] border-[#E60067]/50'
                    : 'bg-white border-[#EFE0E9]'
                } ${!pkg.enabled ? 'opacity-75' : ''}`}
              >
                <div>
                  {pkg.imageUrl && (
                    <img
                      src={pkg.imageUrl}
                      alt={pkg.name}
                      referrerPolicy="no-referrer"
                      className="mb-4 h-36 w-full rounded-xl object-cover border border-[#F0D6E5]"
                    />
                  )}

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span
                          className={
                            pkg.enabled ? 'text-emerald-700' : 'text-[#64748B]'
                          }
                        >
                          {pkg.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                        {pkg.featured && (
                          <span className="inline-flex items-center gap-1 text-[#C20058]">
                            &middot; <Star className="w-3.5 h-3.5 fill-[#E60067] text-[#E60067]" /> Featured
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-lg font-extrabold text-[#0D1438] leading-snug">
                        {pkg.name}
                      </h3>
                    </div>

                    <p className="font-display text-2xl font-extrabold text-[#E60067] tabular-nums shrink-0">
                      {formatBdt(pkg.priceAmount)}
                    </p>
                  </div>

                  <p className="mt-2 text-xs sm:text-sm text-[#4F577A] leading-relaxed">
                    {pkg.description}
                  </p>

                  {pkg.features.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-[#F3DCE9] pt-3">
                      {pkg.features.map((feat, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs text-[#252C50]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#E60067] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Card Actions */}
                <div className="mt-5 pt-4 border-t border-[#F3DCE9] flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleOpenEdit(pkg)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5CEDC] bg-white px-3 py-1.5 text-xs font-bold text-[#0D1438] hover:border-[#E60067] hover:text-[#E60067] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleEnabled(pkg)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5CEDC] bg-white px-3 py-1.5 text-xs font-bold text-[#0D1438] hover:border-[#E60067] cursor-pointer"
                  >
                    <span>{pkg.enabled ? 'Disable' : 'Enable'}</span>
                  </button>

                  {!pkg.featured && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSetFeatured(pkg)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F0C7DC] bg-[#FFF0F7] px-3 py-1.5 text-xs font-bold text-[#C20058] hover:bg-[#FFE3F1] cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>Feature</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(pkg)}
                    className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                    aria-label={`Delete ${pkg.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
