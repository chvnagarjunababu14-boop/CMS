import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DbSiteSettings } from '../types/database';
import { settingsRepository, DEFAULT_SITE_SETTINGS } from '../lib/settingsRepository';

interface SettingsContextType {
  settings: DbSiteSettings;
  loading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
  updateSettings: (
    updates: Partial<Omit<DbSiteSettings, 'id' | 'updated_at'>>
  ) => Promise<{ success: boolean; error: string | null; data?: DbSiteSettings }>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<DbSiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    const res = await settingsRepository.getSettings();
    if (res.data) {
      setSettings(res.data);
      setError(null);
    } else if (res.error) {
      setError(res.error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Synchronize SEO & document metadata whenever settings change
  useEffect(() => {
    if (settings.seo_title) {
      document.title = settings.seo_title;
    }

    if (settings.seo_meta_description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', settings.seo_meta_description);
    }

    if (settings.favicon_url) {
      let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.type = 'image/x-icon';
        link.rel = 'shortcut icon';
        document.head.appendChild(link);
      }
      link.href = settings.favicon_url;
    }
  }, [settings.seo_title, settings.seo_meta_description, settings.favicon_url]);

  const updateSettings = async (
    updates: Partial<Omit<DbSiteSettings, 'id' | 'updated_at'>>
  ): Promise<{ success: boolean; error: string | null; data?: DbSiteSettings }> => {
    const res = await settingsRepository.updateSettings(updates);
    if (res.error || !res.data) {
      return { success: false, error: res.error || 'Failed to update settings' };
    }
    setSettings(res.data);
    return { success: true, error: null, data: res.data };
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        error,
        refreshSettings: fetchSettings,
        updateSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSiteSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      loading: false,
      error: null,
      refreshSettings: async () => {},
      updateSettings: async () => ({ success: true, error: null }),
    };
  }
  return context;
};
