import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Save, ShieldCheck } from 'lucide-react';
import { User } from 'firebase/auth';
import { PaymentMethodId } from '../../data/orderConfig';
import {
  DEFAULT_PAYMENT_SETTINGS,
  ExpandedPaymentSettings,
  saveExpandedPaymentSettings,
  subscribePaymentSettings,
} from '../../services/siteConfigService';
import { PaymentMethodBadge } from '../order/PaymentMethodIcons';

interface PaymentSettingsViewProps {
  adminUser: User;
}

const PROVIDER_META: {
  id: PaymentMethodId;
  name: string;
  numKey: 'bkashNumber' | 'nagadNumber' | 'rocketNumber' | 'upayNumber';
  typeKey:
    | 'bkashAccountType'
    | 'nagadAccountType'
    | 'rocketAccountType'
    | 'upayAccountType';
  enabledKey:
    | 'bkashEnabled'
    | 'nagadEnabled'
    | 'rocketEnabled'
    | 'upayEnabled';
  instKey:
    | 'bkashInstructions'
    | 'nagadInstructions'
    | 'rocketInstructions'
    | 'upayInstructions';
}[] = [
  {
    id: 'bkash',
    name: 'bKash',
    numKey: 'bkashNumber',
    typeKey: 'bkashAccountType',
    enabledKey: 'bkashEnabled',
    instKey: 'bkashInstructions',
  },
  {
    id: 'nagad',
    name: 'Nagad',
    numKey: 'nagadNumber',
    typeKey: 'nagadAccountType',
    enabledKey: 'nagadEnabled',
    instKey: 'nagadInstructions',
  },
  {
    id: 'rocket',
    name: 'Rocket',
    numKey: 'rocketNumber',
    typeKey: 'rocketAccountType',
    enabledKey: 'rocketEnabled',
    instKey: 'rocketInstructions',
  },
  {
    id: 'upay',
    name: 'Upay',
    numKey: 'upayNumber',
    typeKey: 'upayAccountType',
    enabledKey: 'upayEnabled',
    instKey: 'upayInstructions',
  },
];

export const PaymentSettingsView: React.FC<PaymentSettingsViewProps> = ({
  adminUser,
}) => {
  const [form, setForm] = useState<ExpandedPaymentSettings>(
    DEFAULT_PAYMENT_SETTINGS
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribePaymentSettings((config) => {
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

    const anyEnabled =
      form.bkashEnabled ||
      form.nagadEnabled ||
      form.rocketEnabled ||
      form.upayEnabled;
    if (!anyEnabled) {
      setErrorMsg('Please keep at least one manual payment method enabled.');
      return;
    }

    setSaving(true);
    try {
      await saveExpandedPaymentSettings(
        {
          bkashNumber: form.bkashNumber,
          bkashAccountType: form.bkashAccountType,
          bkashEnabled: form.bkashEnabled,
          bkashInstructions: form.bkashInstructions,
          nagadNumber: form.nagadNumber,
          nagadAccountType: form.nagadAccountType,
          nagadEnabled: form.nagadEnabled,
          nagadInstructions: form.nagadInstructions,
          rocketNumber: form.rocketNumber,
          rocketAccountType: form.rocketAccountType,
          rocketEnabled: form.rocketEnabled,
          rocketInstructions: form.rocketInstructions,
          upayNumber: form.upayNumber,
          upayAccountType: form.upayAccountType,
          upayEnabled: form.upayEnabled,
          upayInstructions: form.upayInstructions,
          isLiveNumbers: form.isLiveNumbers,
          supportWhatsapp: form.supportWhatsapp,
        },
        adminUser
      );
      setSuccessMsg(
        'Payment settings saved to Firestore. Updated numbers, account types, and instructions are live on checkout.'
      );
    } catch {
      setErrorMsg(
        'Failed to save payment settings. Make sure every payment number is at least 5 characters long.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438]">
          Payment Settings
        </h2>
        <p className="mt-0.5 text-sm text-[#5A6285]">
          Configure bKash, Nagad, Rocket, and Upay numbers, account types,
          visibility, and custom step-by-step instructions shown at checkout.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-white border border-[#EFE0E9] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {PROVIDER_META.map((provider) => {
              const isEnabled = form[provider.enabledKey];
              return (
                <section
                  key={provider.id}
                  className={`rounded-2xl border p-5 space-y-4 transition-colors ${
                    isEnabled
                      ? 'bg-white border-[#EFE0E9]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F5E6EE]">
                    <div className="flex items-center gap-3">
                      <PaymentMethodBadge method={provider.id} />
                      <div>
                        <h3 className="font-display text-base font-extrabold text-[#0D1438]">
                          {provider.name}
                        </h3>
                        <p className="text-xs text-[#646B8E]">
                          {isEnabled
                            ? 'Visible on customer checkout'
                            : 'Hidden from customer checkout'}
                        </p>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0D1438] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            [provider.enabledKey]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#E60067]"
                      />
                      <span>{isEnabled ? 'Enabled' : 'Disabled'}</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                        Payment Number <span className="text-[#E60067]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={form[provider.numKey]}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            [provider.numKey]: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#E5CEDC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0D1438] tabular-nums focus:border-[#E60067] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                        Account Type
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        placeholder="e.g., Personal · Send Money"
                        value={form[provider.typeKey]}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            [provider.typeKey]: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#E5CEDC] bg-white px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D1438] mb-1.5">
                      Payment Instructions (One step per line)
                    </label>
                    <textarea
                      rows={4}
                      maxLength={800}
                      value={form[provider.instKey]}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          [provider.instKey]: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#E5CEDC] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#0D1438] leading-relaxed focus:border-[#E60067] focus:outline-none"
                    />
                  </div>
                </section>
              );
            })}
          </div>

          {/* Live Mode Switch */}
          <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isLiveNumbers}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    isLiveNumbers: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-[#E60067]"
              />
              <span className="text-sm text-[#2A3154]">
                <strong className="text-[#0D1438]">
                  Activate Live Official Payment Numbers
                </strong>{' '}
                — Enable this once you have replaced the demo placeholder
                numbers with your real bKash, Nagad, Rocket, and Upay numbers.
              </span>
            </label>
            <p className="flex items-center gap-2 text-xs text-[#646B8E]">
              <ShieldCheck className="w-4 h-4 text-[#E60067] shrink-0" />
              <span>
                Only authorized admins can modify payment settings. Public
                visitors receive read-only access for checkout display.
              </span>
            </p>
          </section>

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

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-7 py-3.5 text-sm font-bold text-white glow-pink disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Payment Settings...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save All Payment Settings</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};
