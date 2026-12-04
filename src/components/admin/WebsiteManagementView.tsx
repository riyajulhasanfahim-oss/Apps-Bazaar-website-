import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Globe,
  Image as ImageIcon,
  Loader2,
  Megaphone,
  Save,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  DEFAULT_WEBSITE_CONFIG,
  WebsiteConfig,
  saveWebsiteConfig,
  subscribeWebsiteConfig,
} from '../../services/siteConfigService';

interface WebsiteManagementViewProps {
  adminUser: User;
}

export const WebsiteManagementView: React.FC<WebsiteManagementViewProps> = ({
  adminUser,
}) => {
  const [form, setForm] = useState<WebsiteConfig>(DEFAULT_WEBSITE_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeWebsiteConfig((config) => {
      setForm(config);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const updateField = <K extends keyof WebsiteConfig>(
    key: K,
    value: WebsiteConfig[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const validateUrlOptional = (val: string, label: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) return null;
    if (!/^https:\/\//i.test(trimmed)) {
      return `${label} must start with https:// (or leave blank).`;
    }
    return null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!form.websiteName.trim()) {
      setErrorMsg('Website Name is required.');
      return;
    }
    if (!form.heroHeadline.trim()) {
      setErrorMsg('Hero Headline is required.');
      return;
    }

    const urlErr =
      validateUrlOptional(form.logoUrl, 'Logo URL') ||
      validateUrlOptional(form.bannerImageUrl, 'Homepage Banner Image URL') ||
      validateUrlOptional(form.facebookUrl, 'Facebook URL') ||
      validateUrlOptional(form.youtubeUrl, 'YouTube URL');
    if (urlErr) {
      setErrorMsg(urlErr);
      return;
    }

    setSaving(true);
    try {
      await saveWebsiteConfig(
        {
          websiteName: form.websiteName,
          logoUrl: form.logoUrl,
          bannerImageUrl: form.bannerImageUrl,
          heroHeadline: form.heroHeadline,
          heroDescription: form.heroDescription,
          tagline: form.tagline,
          whatsappNumber: form.whatsappNumber,
          imoNumber: form.imoNumber,
          facebookUrl: form.facebookUrl,
          youtubeUrl: form.youtubeUrl,
          footerDescription: form.footerDescription,
          copyrightText: form.copyrightText,
          announcementNotice: form.announcementNotice,
        },
        adminUser
      );
      setSuccessMsg(
        'Website settings saved to Firestore and published live to the storefront.'
      );
    } catch {
      setErrorMsg(
        'Failed to save website settings. Please verify field lengths and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438]">
          Website Management
        </h2>
        <p className="mt-0.5 text-sm text-[#5A6285]">
          Update your public branding, hero copy, contact numbers, social links,
          footer details, and announcement notice in real time.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="h-44 rounded-2xl bg-white border border-[#EFE0E9] animate-pulse" />
          <div className="h-44 rounded-2xl bg-white border border-[#EFE0E9] animate-pulse" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Branding & Hero Content */}
          <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5E6EE]">
              <Globe className="w-4 h-4 text-[#E60067]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[#0D1438]">
                Brand Identity &amp; Hero Section
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="wm-name"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Website Name <span className="text-[#E60067]">*</span>
                </label>
                <input
                  id="wm-name"
                  type="text"
                  maxLength={80}
                  required
                  value={form.websiteName}
                  onChange={(e) => updateField('websiteName', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wm-tagline"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Website Tagline <span className="text-[#E60067]">*</span>
                </label>
                <input
                  id="wm-tagline"
                  type="text"
                  maxLength={140}
                  required
                  value={form.tagline}
                  onChange={(e) => updateField('tagline', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wm-logo"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Logo URL (Optional HTTPS Image)
                </label>
                <input
                  id="wm-logo"
                  type="url"
                  placeholder="https://example.com/logo.png"
                  value={form.logoUrl}
                  onChange={(e) => updateField('logoUrl', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
                {form.logoUrl && /^https:\/\//i.test(form.logoUrl) && (
                  <div className="mt-2 flex items-center gap-2.5 rounded-xl bg-[#FFF9FC] border border-[#F2DCE8] p-2">
                    <img
                      src={form.logoUrl}
                      alt="Logo preview"
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 rounded-lg object-contain bg-white border border-[#EFE0E9]"
                    />
                    <span className="text-xs text-[#5E6588]">
                      Custom logo preview
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="wm-banner"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Homepage Banner Image URL (Optional HTTPS)
                </label>
                <input
                  id="wm-banner"
                  type="url"
                  placeholder="https://example.com/banner.jpg"
                  value={form.bannerImageUrl}
                  onChange={(e) => updateField('bannerImageUrl', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
                {form.bannerImageUrl &&
                  /^https:\/\//i.test(form.bannerImageUrl) && (
                    <div className="mt-2 flex items-center gap-2.5 rounded-xl bg-[#FFF9FC] border border-[#F2DCE8] p-2">
                      <ImageIcon className="w-4 h-4 text-[#E60067] shrink-0" />
                      <img
                        src={form.bannerImageUrl}
                        alt="Banner preview"
                        referrerPolicy="no-referrer"
                        className="h-10 w-20 rounded-lg object-cover border border-[#EFE0E9]"
                      />
                      <span className="text-xs text-[#5E6588]">
                        Banner image preview
                      </span>
                    </div>
                  )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="wm-headline"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Hero Headline <span className="text-[#E60067]">*</span>
                </label>
                <input
                  id="wm-headline"
                  type="text"
                  maxLength={140}
                  required
                  value={form.heroHeadline}
                  onChange={(e) => updateField('heroHeadline', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="wm-hero-desc"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Hero Description <span className="text-[#E60067]">*</span>
                </label>
                <textarea
                  id="wm-hero-desc"
                  rows={3}
                  maxLength={500}
                  required
                  value={form.heroDescription}
                  onChange={(e) =>
                    updateField('heroDescription', e.target.value)
                  }
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Announcement Notice */}
          <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5E6EE]">
              <Megaphone className="w-4 h-4 text-[#E60067]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[#0D1438]">
                Announcement Notice
              </h3>
            </div>
            <div>
              <label
                htmlFor="wm-announcement"
                className="block text-xs font-bold text-[#0D1438] mb-1.5"
              >
                Top Homepage Announcement (Leave blank to hide)
              </label>
              <input
                id="wm-announcement"
                type="text"
                maxLength={240}
                placeholder="e.g., Special Offer: Fast 2–3 hour Ludo Game App + Website setup available today!"
                value={form.announcementNotice}
                onChange={(e) =>
                  updateField('announcementNotice', e.target.value)
                }
                className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
              />
            </div>
          </section>

          {/* Contact & Social Links */}
          <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#0D1438] pb-3 border-b border-[#F5E6EE]">
              Contact Numbers &amp; Social Media Links
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="wm-whatsapp"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  WhatsApp Number
                </label>
                <input
                  id="wm-whatsapp"
                  type="text"
                  maxLength={40}
                  placeholder="+880 1XXXXXXXXX"
                  value={form.whatsappNumber}
                  onChange={(e) =>
                    updateField('whatsappNumber', e.target.value)
                  }
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] tabular-nums focus:border-[#E60067] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wm-imo"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  IMO Number
                </label>
                <input
                  id="wm-imo"
                  type="text"
                  maxLength={40}
                  placeholder="+880 1XXXXXXXXX"
                  value={form.imoNumber}
                  onChange={(e) => updateField('imoNumber', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] tabular-nums focus:border-[#E60067] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wm-facebook"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Facebook URL (HTTPS)
                </label>
                <input
                  id="wm-facebook"
                  type="url"
                  placeholder="https://facebook.com/yourpage"
                  value={form.facebookUrl}
                  onChange={(e) => updateField('facebookUrl', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wm-youtube"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  YouTube URL (HTTPS)
                </label>
                <input
                  id="wm-youtube"
                  type="url"
                  placeholder="https://youtube.com/@yourchannel"
                  value={form.youtubeUrl}
                  onChange={(e) => updateField('youtubeUrl', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Footer Content */}
          <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#0D1438] pb-3 border-b border-[#F5E6EE]">
              Footer Text &amp; Copyright
            </h3>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="wm-footer-desc"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Footer Description
                </label>
                <textarea
                  id="wm-footer-desc"
                  rows={2}
                  maxLength={400}
                  value={form.footerDescription}
                  onChange={(e) =>
                    updateField('footerDescription', e.target.value)
                  }
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wm-copyright"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Copyright Text
                </label>
                <input
                  id="wm-copyright"
                  type="text"
                  maxLength={160}
                  value={form.copyrightText}
                  onChange={(e) => updateField('copyrightText', e.target.value)}
                  className="w-full rounded-xl border border-[#E5CEDC] px-3.5 py-2.5 text-sm text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                />
              </div>
            </div>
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

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-7 py-3.5 text-sm font-bold text-white glow-pink disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Website Settings</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
