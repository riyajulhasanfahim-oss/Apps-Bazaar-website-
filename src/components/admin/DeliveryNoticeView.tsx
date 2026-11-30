import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Loader2, Save } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  DEFAULT_DELIVERY_NOTICE,
  DeliveryNoticeConfig,
  saveDeliveryNotice,
  subscribeDeliveryNotice,
} from '../../services/siteConfigService';

interface DeliveryNoticeViewProps {
  adminUser: User;
}

export const DeliveryNoticeView: React.FC<DeliveryNoticeViewProps> = ({
  adminUser,
}) => {
  const [form, setForm] = useState<DeliveryNoticeConfig>(
    DEFAULT_DELIVERY_NOTICE
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeDeliveryNotice((config) => {
      setForm(config);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!form.title.trim() || !form.description.trim()) {
      setErrorMsg('Notice title and description are required.');
      return;
    }

    setSaving(true);
    try {
      await saveDeliveryNotice(
        {
          enabled: form.enabled,
          title: form.title,
          estimatedTime: form.estimatedTime,
          description: form.description,
        },
        adminUser
      );
      setSuccessMsg(
        'Delivery notice saved to Firestore and updated across the checkout and confirmation pages.'
      );
    } catch {
      setErrorMsg('Could not save delivery notice. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438]">
          Delivery Notice Management
        </h2>
        <p className="mt-0.5 text-sm text-[#5A6285]">
          Control the setup &amp; delivery time notice displayed on the order
          confirmation page, checkout summary, and pricing section.
        </p>
      </div>

      {loading ? (
        <div className="h-56 rounded-2xl bg-white border border-[#EFE0E9] animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSave}
            className="lg:col-span-7 rounded-2xl bg-white border border-[#EFE0E9] p-5 sm:p-6 space-y-4"
          >
            <label className="flex items-center justify-between rounded-xl bg-[#FFF9FC] border border-[#F0D6E5] px-4 py-3 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#0D1438]">
                  Display Delivery Notice to Customers
                </p>
                <p className="text-xs text-[#646B8E]">
                  Show on Order Confirmation and customer checkout views
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, enabled: e.target.checked }))
                }
                className="h-4 w-4 accent-[#E60067]"
              />
            </label>

            <div>
              <label
                htmlFor="dn-title"
                className="block text-xs font-bold text-[#0D1438] mb-1.5"
              >
                Notice Title <span className="text-[#E60067]">*</span>
              </label>
              <input
                id="dn-title"
                type="text"
                required
                maxLength={120}
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="dn-time"
                className="block text-xs font-bold text-[#0D1438] mb-1.5"
              >
                Estimated Delivery Time <span className="text-[#E60067]">*</span>
              </label>
              <input
                id="dn-time"
                type="text"
                required
                maxLength={80}
                placeholder="e.g., 2–3 hours"
                value={form.estimatedTime}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    estimatedTime: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="dn-desc"
                className="block text-xs font-bold text-[#0D1438] mb-1.5"
              >
                Notice Description <span className="text-[#E60067]">*</span>
              </label>
              <textarea
                id="dn-desc"
                rows={4}
                required
                maxLength={600}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] leading-relaxed focus:border-[#E60067] focus:outline-none"
              />
            </div>

            {successMsg && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-800">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-6 py-3 text-sm font-bold text-white glow-pink disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Delivery Notice</span>
                </>
              )}
            </button>
          </form>

          {/* Live Customer Preview Card */}
          <aside className="lg:col-span-5 rounded-2xl bg-white border border-[#EFE0E9] p-5 space-y-3">
            <p className="text-xs font-bold text-[#5A6285]">
              Live Customer Preview
            </p>
            {form.enabled ? (
              <div className="rounded-2xl bg-[#FFF5FA] border border-[#F2D1E3] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-extrabold text-[#0D1438] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#E60067] shrink-0" />
                    <span>{form.title || 'Delivery Notice'}</span>
                  </p>
                  <span className="text-xs font-bold text-[#C20058] whitespace-nowrap">
                    {form.estimatedTime}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#3F476A] leading-relaxed">
                  {form.description}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#E2E8F0] p-6 text-center text-xs text-[#64748B]">
                Delivery notice is currently disabled and hidden on storefront
                pages.
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
