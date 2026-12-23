import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { settingsRepository, DEFAULT_SITE_SETTINGS, mergeWithDefaults, validateSettings } from '../lib/settingsRepository';
import { SettingsProvider } from '../context/SettingsContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ProductsPage } from '../pages/ProductsPage';
import { ContactPage } from '../pages/ContactPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';
import { productsRepository } from '../lib/productsRepository';
import { DbSiteSettings } from '../types/database';

describe('Store Configuration Center — Upgraded Settings Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. Settings Persistence & Safe Defaults', () => {
    it('returns default settings when fields are absent or null', () => {
      const partialData: Partial<DbSiteSettings> = {
        id: 'general',
        brand_name: 'Custom Harvest',
        contact_email: 'custom@fieldbitez.com',
        // All others omitted or null
        tagline: null,
        products_per_row: null,
        store_status: null,
      };

      const merged = mergeWithDefaults(partialData);
      expect(merged.brand_name).toBe('Custom Harvest');
      expect(merged.contact_email).toBe('custom@fieldbitez.com');
      expect(merged.standard_pack_size).toBe(DEFAULT_SITE_SETTINGS.standard_pack_size);
      expect(merged.products_per_row).toBe(3);
      expect(merged.store_status).toBe('open');
      expect(merged.enquiries_enabled).toBe(true);
      expect(merged.show_category_filters).toBe(true);
      expect(merged.catalogue_order).toBe('name_asc');
    });

    it('merges completely empty or undefined data gracefully', () => {
      const merged = mergeWithDefaults(null);
      expect(merged.brand_name).toBe('Fieldbitez');
      expect(merged.contact_email).toBe('info@fieldbitez.com');
      expect(merged.hero_heading).toBe('Colour from the field.');
    });

    it('validates settings inputs (brand name, email, density, order, store status, length bounds)', () => {
      // Empty brand name
      expect(validateSettings({ brand_name: '   ' }).isValid).toBe(false);

      // Invalid email
      expect(validateSettings({ contact_email: 'invalid-email' }).isValid).toBe(false);

      // Invalid products per row
      // @ts-expect-error Testing invalid value
      expect(validateSettings({ products_per_row: 5 }).isValid).toBe(false);

      // Invalid catalogue order
      // @ts-expect-error Testing invalid value
      expect(validateSettings({ catalogue_order: 'invalid_order' }).isValid).toBe(false);

      // Invalid store status
      // @ts-expect-error Testing invalid value
      expect(validateSettings({ store_status: 'unknown' }).isValid).toBe(false);

      // SEO title length limit
      const longTitle = 'A'.repeat(125);
      expect(validateSettings({ seo_title: longTitle }).isValid).toBe(false);

      // Valid settings
      expect(
        validateSettings({
          brand_name: 'Botanical Craft',
          contact_email: 'craft@fieldbitez.com',
          products_per_row: 4,
          catalogue_order: 'name_desc',
          store_status: 'open',
          seo_title: 'Fieldbitez Storefront',
        }).isValid
      ).toBe(true);
    });
  });

  describe('2. Public Storefront Integration & Reactivity', () => {
    it('updates Header brand name, tagline, and displays announcement banner', async () => {
      const customSettings: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        brand_name: 'Fieldbitez Organics',
        tagline: 'Single-Origin Superfoods',
        announcement_banner_enabled: true,
        announcement_banner_text: 'Seasonal Harvest Discount Active',
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: customSettings,
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <Header />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Fieldbitez Organics')).toBeInTheDocument();
        expect(screen.getByText('Single-Origin Superfoods')).toBeInTheDocument();
        expect(screen.getByText('Seasonal Harvest Discount Active')).toBeInTheDocument();
      });
    });

    it('displays store maintenance notice in Header when store_status is maintenance', async () => {
      const maintenanceSettings: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        store_status: 'maintenance',
        maintenance_notice: 'Undergoing Scheduled Botanical Inventory Audit',
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: maintenanceSettings,
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <Header />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(
          screen.getByText('Undergoing Scheduled Botanical Inventory Audit')
        ).toBeInTheDocument();
      });
    });

    it('displays store closed notice in Header when store_status is closed', async () => {
      const closedSettings: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        store_status: 'closed',
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: closedSettings,
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <Header />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(
          screen.getByText(/Orders & sample enquiries are temporarily closed/i)
        ).toBeInTheDocument();
      });
    });

    it('updates Footer with dynamic contact details, phone, and standard pack size', async () => {
      const customSettings: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        brand_name: 'Fieldbitez Harvests',
        contact_email: 'wholesale@fieldbitez.com',
        contact_phone: '+1 (800) 777-9999',
        contact_address: 'Pacific Harvest District',
        business_hours: 'Mon-Fri 8am-4pm PST',
        standard_pack_size: '250 g',
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: customSettings,
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <Footer />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Fieldbitez Harvests')).toBeInTheDocument();
        expect(screen.getByText('wholesale@fieldbitez.com')).toBeInTheDocument();
        expect(screen.getByText('+1 (800) 777-9999')).toBeInTheDocument();
        expect(screen.getByText('Pacific Harvest District')).toBeInTheDocument();
        expect(screen.getByText('Mon-Fri 8am-4pm PST')).toBeInTheDocument();
        expect(screen.getByText('Standard Pack: 250 g')).toBeInTheDocument();
      });
    });

    it('updates document.title and meta description dynamically in SettingsContext', async () => {
      const seoSettings: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        seo_title: 'Custom Title — Fieldbitez Shop',
        seo_meta_description: 'Custom meta description for organic powders.',
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: seoSettings,
        error: null,
      });

      render(
        <SettingsProvider>
          <div>SEO Test Consumer</div>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(document.title).toBe('Custom Title — Fieldbitez Shop');
        const meta = document.querySelector('meta[name="description"]');
        expect(meta?.getAttribute('content')).toBe('Custom meta description for organic powders.');
      });
    });
  });

  describe('3. ProductsPage Catalogue Configuration', () => {
    it('respects show_category_filters = false by hiding filter buttons', async () => {
      const settingsNoFilters: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        show_category_filters: false,
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: settingsNoFilters,
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <ProductsPage />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(screen.queryByText('Filter:')).not.toBeInTheDocument();
        expect(screen.getByText(/Full Collection/i)).toBeInTheDocument();
      });
    });

    it('sorts catalogue by name_desc when catalogue_order is name_desc', async () => {
      const descSettings: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        catalogue_order: 'name_desc',
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: descSettings,
        error: null,
      });

      vi.spyOn(productsRepository, 'getPublishedProducts').mockResolvedValue({
        data: [
          { id: '1', slug: 'banana', name: 'Banana Powder', category: 'Fruit Powder', packSize: '100 g', image: '/img/banana.png', isPublished: true },
          { id: '2', slug: 'strawberry', name: 'Strawberry Powder', category: 'Fruit Powder', packSize: '100 g', image: '/img/strawberry.png', isPublished: true },
        ],
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <ProductsPage />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        const headings = screen.getAllByRole('heading', { level: 3 });
        const titles = headings.map((h) => h.textContent);
        const strawberryIndex = titles.findIndex((t) => t?.includes('Strawberry'));
        const bananaIndex = titles.findIndex((t) => t?.includes('Banana'));
        expect(strawberryIndex).toBeGreaterThanOrEqual(0);
        expect(bananaIndex).toBeGreaterThanOrEqual(0);
        expect(strawberryIndex).toBeLessThan(bananaIndex);
      });
    });
  });

  describe('4. Enquiries & Ordering Disablement Enforcement', () => {
    it('disables enquiry submissions in ContactPage when enquiries_enabled is false', async () => {
      const disabledSettings: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        enquiries_enabled: false,
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: disabledSettings,
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <ContactPage />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(
          screen.getByText('Enquiry Submissions Temporarily Paused')
        ).toBeInTheDocument();
      });

      // Submit button should reflect paused state and be disabled
      const submitBtn = screen.getByRole('button', { name: /Submissions Paused/i });
      expect(submitBtn).toBeDisabled();

      // Form inputs should be disabled
      expect(screen.getByLabelText(/Full Name/i)).toBeDisabled();
      expect(screen.getByLabelText(/Email Address/i)).toBeDisabled();
    });

    it('renders custom confirmation message upon successful submission', async () => {
      const customConfirmation = 'Custom thank you note: we received your botanical request!';
      const customSettings: DbSiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        enquiry_confirmation_message: customConfirmation,
      };

      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: customSettings,
        error: null,
      });

      const { enquiriesRepository } = await import('../lib/enquiriesRepository');
      vi.spyOn(enquiriesRepository, 'submitEnquiry').mockResolvedValue({
        data: {
          id: 'test-enq-1',
          full_name: 'Alex Green',
          email: 'alex@example.com',
          enquiry_type: 'Sample Request',
          message: 'Inquiring about 100g sample packages.',
          status: 'new',
          created_at: new Date().toISOString(),
        },
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <ContactPage />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
      });

      fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Alex Green' } });
      fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'alex@example.com' } });
      fireEvent.change(screen.getByLabelText(/Enquiry Details/i), { target: { value: 'Inquiring about 100g sample packages.' } });

      const form = screen.getByRole('button', { name: /Submit Enquiry/i }).closest('form')!;
      fireEvent.submit(form);

      await waitFor(() => {
        expect(screen.getByText(customConfirmation)).toBeInTheDocument();
      });
    });
  });

  describe('5. Admin Settings Page (Store Configuration Center)', () => {
    it('switches tabs and displays respective configuration panels', async () => {
      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: { ...DEFAULT_SITE_SETTINGS },
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <AdminSettingsPage />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('General & Brand Identity')).toBeInTheDocument();
      });

      // Switch to Appearance tab
      fireEvent.click(screen.getByRole('button', { name: /Appearance/i }));
      expect(screen.getByText('Storefront Appearance & Copy')).toBeInTheDocument();

      // Switch to Product Display tab
      fireEvent.click(screen.getByRole('button', { name: /Product Display/i }));
      expect(screen.getByText('Product Display & Catalogue Preferences')).toBeInTheDocument();
      expect(screen.getByText('Authoritative Product Weight Rule')).toBeInTheDocument();

      // Switch to Enquiries & Ordering tab
      fireEvent.click(screen.getByRole('button', { name: /Enquiries & Ordering/i }));
      expect(screen.getByText('Enquiries & Customer Ordering')).toBeInTheDocument();

      // Switch to SEO & Social tab
      fireEvent.click(screen.getByRole('button', { name: /SEO & Social/i }));
      expect(screen.getByText('Search Engine & Social Optimization')).toBeInTheDocument();

      // Switch to Store Status & System tab
      fireEvent.click(screen.getByRole('button', { name: /Store Status & System/i }));
      expect(screen.getByText('Store Operational Status & System Health')).toBeInTheDocument();
      expect(screen.getByText('Backend Architecture & Credentials Safety')).toBeInTheDocument();
    });

    it('shows warning modal when admin attempts to disable enquiries', async () => {
      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: { ...DEFAULT_SITE_SETTINGS, enquiries_enabled: true },
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <AdminSettingsPage />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Enquiries & Ordering/i })).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole('button', { name: /Enquiries & Ordering/i }));

      // Find the toggle for Accept New Enquiry Submissions
      const toggle = screen.getByLabelText(/Accept New Enquiry Submissions/i) || screen.getByRole('checkbox', { checked: true });
      fireEvent.click(toggle);

      // Warning modal should appear
      await waitFor(() => {
        expect(screen.getByText('Disable Customer Enquiries?')).toBeInTheDocument();
        expect(
          screen.getByText(/Disabling enquiries will immediately reject all new submission attempts/i)
        ).toBeInTheDocument();
      });

      // Confirm disable
      fireEvent.click(screen.getByRole('button', { name: /Yes, Disable Submissions/i }));

      await waitFor(() => {
        expect(screen.queryByText('Disable Customer Enquiries?')).not.toBeInTheDocument();
      });
    });

    it('shows unsaved changes indicator when fields are modified', async () => {
      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: { ...DEFAULT_SITE_SETTINGS },
        error: null,
      });

      render(
        <SettingsProvider>
          <MemoryRouter>
            <AdminSettingsPage />
          </MemoryRouter>
        </SettingsProvider>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('Fieldbitez')).toBeInTheDocument();
      });

      expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();

      // Modify brand name
      fireEvent.change(screen.getByDisplayValue('Fieldbitez'), {
        target: { value: 'Fieldbitez Botanical Co.' },
      });

      expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
    });
  });
});
