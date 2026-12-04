import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { OLD_PRICE_FORMATTED, formatBdt } from '../data/orderConfig';
import {
  DEFAULT_DELIVERY_NOTICE,
  DEFAULT_MANAGED_PACKAGES,
  DEFAULT_PAYMENT_SETTINGS,
  DEFAULT_WEBSITE_CONFIG,
  DeliveryNoticeConfig,
  ExpandedPaymentSettings,
  ManagedPackage,
  SinglePaymentMethodSetting,
  WebsiteConfig,
  extractMethodSettingsList,
  subscribeDeliveryNotice,
  subscribePaymentSettings,
  subscribePublicPackages,
  subscribeWebsiteConfig,
} from '../services/siteConfigService';

interface StorefrontConfigValue {
  websiteConfig: WebsiteConfig;
  packages: ManagedPackage[];
  packagesFromFirestore: boolean;
  featuredPackage: ManagedPackage;
  startingPriceFormatted: string;
  oldPriceFormatted: string;
  paymentSettings: ExpandedPaymentSettings;
  paymentMethodsList: SinglePaymentMethodSetting[];
  enabledPaymentMethods: SinglePaymentMethodSetting[];
  deliveryNotice: DeliveryNoticeConfig;
}

const StorefrontConfigContext = createContext<StorefrontConfigValue | null>(null);

export const StorefrontConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [websiteConfig, setWebsiteConfig] = useState<WebsiteConfig>(
    DEFAULT_WEBSITE_CONFIG
  );
  const [packages, setPackages] = useState<ManagedPackage[]>(
    DEFAULT_MANAGED_PACKAGES
  );
  const [packagesFromFirestore, setPackagesFromFirestore] = useState(false);
  const [paymentSettings, setPaymentSettings] =
    useState<ExpandedPaymentSettings>(DEFAULT_PAYMENT_SETTINGS);
  const [deliveryNotice, setDeliveryNotice] = useState<DeliveryNoticeConfig>(
    DEFAULT_DELIVERY_NOTICE
  );

  useEffect(() => {
    const unsubWebsite = subscribeWebsiteConfig(setWebsiteConfig);
    const unsubPackages = subscribePublicPackages((list, fromDb) => {
      setPackages(list);
      setPackagesFromFirestore(fromDb);
    });
    const unsubPayments = subscribePaymentSettings(setPaymentSettings);
    const unsubDelivery = subscribeDeliveryNotice(setDeliveryNotice);

    return () => {
      unsubWebsite();
      unsubPackages();
      unsubPayments();
      unsubDelivery();
    };
  }, []);

  // Keep document title synchronized with Website Management name
  useEffect(() => {
    if (websiteConfig.websiteName) {
      document.title = `${websiteConfig.websiteName} — ${websiteConfig.tagline}`;
    }
  }, [websiteConfig.websiteName, websiteConfig.tagline]);

  const value = useMemo<StorefrontConfigValue>(() => {
    const sourcePackages =
      packages.length > 0 ? packages : DEFAULT_MANAGED_PACKAGES;
    // Enforce single ৳3,000 plan on the public storefront
    const singlePlan =
      sourcePackages.find((p) => p.priceAmount === 3000) ??
      sourcePackages.find((p) => p.id === 'starter-smm-bundle') ??
      sourcePackages.find((p) => p.featured) ??
      sourcePackages[0];
    const activePackages = [singlePlan];
    const paymentMethodsList = extractMethodSettingsList(paymentSettings);
    const enabledPaymentMethods = paymentMethodsList.filter((m) => m.enabled);

    return {
      websiteConfig,
      packages: activePackages,
      packagesFromFirestore,
      featuredPackage: singlePlan,
      startingPriceFormatted: formatBdt(singlePlan.priceAmount),
      oldPriceFormatted: OLD_PRICE_FORMATTED,
      paymentSettings,
      paymentMethodsList,
      enabledPaymentMethods,
      deliveryNotice,
    };
  }, [
    websiteConfig,
    packages,
    packagesFromFirestore,
    paymentSettings,
    deliveryNotice,
  ]);

  return (
    <StorefrontConfigContext.Provider value={value}>
      {children}
    </StorefrontConfigContext.Provider>
  );
};

export function useStorefrontConfig(): StorefrontConfigValue {
  const ctx = useContext(StorefrontConfigContext);
  if (!ctx) {
    throw new Error(
      'useStorefrontConfig must be used inside StorefrontConfigProvider'
    );
  }
  return ctx;
}
