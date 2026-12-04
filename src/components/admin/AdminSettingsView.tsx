import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { AUTHORIZED_ADMIN_EMAIL } from '../../services/orderService';
import {
  DEFAULT_MESSAGE_TEMPLATES,
  MessageTemplatesConfig,
  saveMessageTemplates,
  subscribeMessageTemplates,
} from '../../services/siteConfigService';

interface AdminSettingsViewProps {
  adminUser: User;
}

const TEMPLATE_FIELDS: {
  key: keyof Omit<MessageTemplatesConfig, 'updatedBy' | 'updatedAt'>;
  label: string;
  helper: string;
}[] = [
  {
    key: 'orderConfirmation',
    label: 'Order Confirmation Template',
    helper: 'Sent when acknowledging a newly submitted order request.',
  },
  {
    key: 'paymentConfirmation',
    label: 'Payment Confirmation Template',
    helper: 'Sent after manually verifying the customer Transaction ID.',
  },
  {
    key: 'orderProcessing',
    label: 'Order Processing Template',
    helper: 'Sent while the team is actively configuring the Ludo Game App & Website.',
  },
  {
    key: 'orderCompleted',
    label: 'Order Completed Template',
    helper: 'Sent when app setup is finished and ready for customer delivery.',
  },
];

const PLACEHOLDER_TOKENS = [
  '{customerName}',
  '{requestId}',
  '{packageName}',
  '{amount}',
  '{paymentMethod}',
  '{estimatedTime}',
];

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({
  adminUser,
}) => {
  const [templates, setTemplates] = useState<MessageTemplatesConfig>(
    DEFAULT_MESSAGE_TEMPLATES
  );
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [savingTemplates, setSavingTemplates] = useState(false);
  const [templatesSavedMsg, setTemplatesSavedMsg] = useState<string | null>(
    null
  );
  const [templatesError, setTemplatesError] = useState<string | null>(null);

  useEffect(() => {
    const unsubTemplates = subscribeMessageTemplates(
      (cfg) => {
        setTemplates(cfg);
        setLoadingTemplates(false);
      },
      () => {
        setLoadingTemplates(false);
      }
    );

    return () => {
      unsubTemplates();
    };
  }, []);

  const handleSaveTemplates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingTemplates) return;
    setSavingTemplates(true);
    setTemplatesSavedMsg(null);
    setTemplatesError(null);

    try {
      await saveMessageTemplates(
        {
          orderConfirmation: templates.orderConfirmation,
          paymentConfirmation: templates.paymentConfirmation,
          orderProcessing: templates.orderProcessing,
          orderCompleted: templates.orderCompleted,
        },
        adminUser
      );
      setTemplatesSavedMsg(
        'Customer communication message templates saved to Firestore.'
      );
    } catch {
      setTemplatesError(
        'Could not save message templates. Ensure all fields are under 1,000 characters and try again.'
      );
    } finally {
      setSavingTemplates(false);
    }
  };

  const handleResetTemplates = () => {
    setTemplates((prev) => ({
      ...prev,
      ...DEFAULT_MESSAGE_TEMPLATES,
    }));
    setTemplatesSavedMsg(null);
    setTemplatesError(null);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438]">
          Admin Settings
        </h2>
        <p className="mt-0.5 text-sm text-[#5A6285]">
          Customize customer communication message templates used in Order
          Details and view active administrator security status.
        </p>
      </div>

      {/* Customer Communication Message Templates */}
      <form
        onSubmit={handleSaveTemplates}
        className="rounded-2xl bg-white border border-[#EFE0E9] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#F5E6EE]">
          <div>
            <h3 className="font-display text-base font-bold text-[#0D1438] flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-[#E60067]" />
              <span>Customer Communication Templates</span>
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#5E6588]">
              Used for one-click WhatsApp and clipboard outreach inside each
              order&apos;s detail drawer.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetTemplates}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5CEDC] bg-white hover:border-[#E60067] px-3 py-1.5 text-xs font-bold text-[#0D1438] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#E60067]" />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="rounded-xl bg-[#FFF9FC] border border-[#F0D6E5] px-4 py-3 text-xs text-[#4A5275]">
          <p className="font-bold text-[#0D1438] mb-1.5">
            Available dynamic variables (auto-filled per order):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PLACEHOLDER_TOKENS.map((token) => (
              <code
                key={token}
                className="rounded-md bg-white border border-[#EED0E2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#C80059]"
              >
                {token}
              </code>
            ))}
          </div>
        </div>

        {loadingTemplates ? (
          <div className="h-44 rounded-xl bg-[#F8F1F5] animate-pulse" />
        ) : (
          <>
            <div className="space-y-4">
              {TEMPLATE_FIELDS.map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={`tpl-${field.key}`}
                    className="block text-xs font-bold text-[#0D1438]"
                  >
                    {field.label}
                  </label>
                  <p className="text-[11px] text-[#646B8E] mt-0.5 mb-1.5">
                    {field.helper}
                  </p>
                  <textarea
                    id={`tpl-${field.key}`}
                    rows={3}
                    maxLength={1000}
                    required
                    value={templates[field.key]}
                    onChange={(e) =>
                      setTemplates((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E60067]/15"
                  />
                </div>
              ))}
            </div>

            {templatesSavedMsg && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{templatesSavedMsg}</span>
              </div>
            )}

            {templatesError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-800">
                {templatesError}
              </div>
            )}

            <button
              type="submit"
              disabled={savingTemplates}
              className="inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-6 py-3 text-sm font-bold text-white glow-pink disabled:opacity-60 cursor-pointer"
            >
              {savingTemplates ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Templates...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Message Templates</span>
                </>
              )}
            </button>
          </>
        )}
      </form>

      {/* Single Authorized Admin Access Status */}
      <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-[#F5E6EE]">
          <h3 className="font-display text-base font-bold text-[#0D1438] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E60067]" />
            <span>Single-Admin Access Lock</span>
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#5E6588]">
            Admin Panel access is strictly locked to a single verified
            administrator email. Public sign-up and additional admin accounts
            are disabled at both the application and Firestore Security Rules
            layers.
          </p>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5 text-xs text-[#475569]">
          <p>
            Authorized Admin Email:{' '}
            <strong className="text-[#0D1438]">{AUTHORIZED_ADMIN_EMAIL}</strong>
          </p>
          <p>
            Active Session:{' '}
            <strong className="text-[#0D1438]">{adminUser.email}</strong>{' '}
            &middot; UID: <code className="font-mono">{adminUser.uid}</code>
          </p>
        </div>
      </section>
    </div>
  );
};
