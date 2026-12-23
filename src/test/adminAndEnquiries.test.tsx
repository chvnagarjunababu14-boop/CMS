import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminEnquiriesPage } from '../pages/admin/AdminEnquiriesPage';
import { ContactPage } from '../pages/ContactPage';
import { enquiriesRepository } from '../lib/enquiriesRepository';
import { productsRepository } from '../lib/productsRepository';
import { insforge } from '../lib/insforge';
import { DbProduct, DbEnquiry } from '../types/database';

const mockProducts: DbProduct[] = [
  {
    id: 'fbc3ef4f-3cf9-4953-9f17-cb633b947bc4',
    name: 'Banana Powder',
    slug: 'banana-powder',
    category: 'Fruit Powder',
    pack_size: '100 g',
    image_url: 'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/banana.png',
    is_published: true,
  },
  {
    id: 'e6c592f3-dcc1-472c-9870-72d13b84a316',
    name: 'Beetroot Powder',
    slug: 'beetroot-powder',
    category: 'Vegetable Powder',
    pack_size: '100 g',
    image_url: 'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/beetroot.png',
    is_published: true,
  },
  {
    id: '0f6bc896-f673-4a09-94da-1274d59d575e',
    name: 'Draft Harvest',
    slug: 'draft-harvest',
    category: 'Fruit Powder',
    pack_size: '100 g',
    image_url: 'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/draft.png',
    is_published: false,
  },
];

const mockEnquiries: DbEnquiry[] = [
  {
    id: 'enq-1',
    product_id: 'fbc3ef4f-3cf9-4953-9f17-cb633b947bc4',
    full_name: 'Alice Botanical',
    email: 'alice@example.com',
    product_interest: 'Banana Powder',
    enquiry_type: 'Sample Request',
    message: 'We are requesting 2 sample pouches for smoothie testing.',
    status: 'new',
    created_at: '2026-10-25T10:00:00Z',
    product: mockProducts[0],
  },
  {
    id: 'enq-2',
    product_id: 'fbc3ef4f-3cf9-4953-9f17-cb633b947bc4',
    full_name: 'Bob Wholesale',
    email: 'bob@example.com',
    product_interest: 'Banana Powder',
    enquiry_type: 'Wholesale & Bulk',
    message: 'Looking for 50 kg bulk supply specifications.',
    status: 'reviewed',
    created_at: '2026-10-24T12:00:00Z',
    product: mockProducts[0],
  },
  {
    id: 'enq-3',
    product_id: null,
    full_name: 'Carol General',
    email: 'carol@example.com',
    product_interest: null,
    enquiry_type: 'General Question',
    message: 'General inquiry regarding international shipping options.',
    status: 'contacted',
    created_at: '2026-10-23T09:00:00Z',
    product: null,
  },
];

describe('Fieldbitez CMS: Dashboard & Product-Specific Enquiry Management', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    enquiriesRepository._resetThrottle();
  });

  describe('1. Dashboard Metrics & Stats Derivation', () => {
    it('calculates factual stats from database records without inventing metrics', () => {
      const stats = enquiriesRepository.calculateStats(mockEnquiries, mockProducts);

      expect(stats.totalEnquiries).toBe(3);
      expect(stats.newEnquiries).toBe(1);
      expect(stats.reviewedEnquiries).toBe(1);
      expect(stats.contactedEnquiries).toBe(1);
      expect(stats.closedEnquiries).toBe(0);
      expect(stats.generalEnquiriesCount).toBe(1);
      expect(stats.productEnquiriesCount).toBe(2);

      // Banana Powder has 2 enquiries, Beetroot has 0
      expect(stats.enquiryCountsByProduct['fbc3ef4f-3cf9-4953-9f17-cb633b947bc4']).toBe(2);
      expect(stats.enquiryCountsByProduct['e6c592f3-dcc1-472c-9870-72d13b84a316']).toBe(0);

      // Most enquired product correctly identified
      expect(stats.mostEnquiredProduct).toEqual({
        productId: 'fbc3ef4f-3cf9-4953-9f17-cb633b947bc4',
        productName: 'Banana Powder',
        count: 2,
      });
    });

    it('handles empty database enquiries gracefully with useful empty states', () => {
      const stats = enquiriesRepository.calculateStats([], mockProducts);

      expect(stats.totalEnquiries).toBe(0);
      expect(stats.newEnquiries).toBe(0);
      expect(stats.generalEnquiriesCount).toBe(0);
      expect(stats.productEnquiriesCount).toBe(0);
      expect(stats.mostEnquiredProduct).toBeNull();
    });

    it('renders AdminDashboardPage with summary cards and recent enquiries table', async () => {
      vi.spyOn(productsRepository, 'getAllProductsAdmin').mockResolvedValue({
        data: mockProducts,
        error: null,
      });
      vi.spyOn(enquiriesRepository, 'getEnquiriesAdmin').mockResolvedValue({
        data: mockEnquiries,
        error: null,
      });

      render(
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Routes>
        </MemoryRouter>
      );

      // Wait for metrics to load
      await waitFor(() => {
        expect(screen.getByText('Operations Dashboard')).toBeInTheDocument();
      });

      // Total products card (3 products, 2 published, 1 draft)
      expect(screen.getByText('2 Published')).toBeInTheDocument();
      expect(screen.getByText('1 Draft')).toBeInTheDocument();

      // Total enquiries (3)
      expect(screen.getByText('2 Product-linked')).toBeInTheDocument();

      // Top Enquired Product (Banana Powder)
      expect(screen.getAllByText('Banana Powder').length).toBeGreaterThan(0);
      expect(screen.getAllByText(/customer enquiries/i).length).toBeGreaterThan(0);

      // Recent customer table
      expect(screen.getByText('Alice Botanical')).toBeInTheDocument();
      expect(screen.getByText('Carol General')).toBeInTheDocument();
      expect(screen.getByText('General Enquiry')).toBeInTheDocument();
    });
  });

  describe('2. Public Enquiry Flows: Product-Specific & General', () => {
    it('submits a product-specific enquiry and saves valid product_id association', async () => {
      const insertMock = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: 'enq-new',
              product_id: 'fbc3ef4f-3cf9-4953-9f17-cb633b947bc4',
              full_name: 'Dave Customer',
              email: 'dave@example.com',
              product_interest: 'Banana Powder',
              enquiry_type: 'Sample Request',
              message: 'Requesting wholesale sample for product formulation.',
              status: 'new',
              created_at: new Date().toISOString(),
            },
            error: null,
          }),
        }),
      });

      vi.spyOn(insforge.database, 'from').mockReturnValue({
        insert: insertMock,
      } as unknown as ReturnType<typeof insforge.database.from>);

      const result = await enquiriesRepository.submitEnquiry({
        fullName: 'Dave Customer',
        email: 'dave@example.com',
        productId: 'fbc3ef4f-3cf9-4953-9f17-cb633b947bc4',
        productInterest: 'Banana Powder',
        enquiryType: 'Sample Request',
        message: 'Requesting wholesale sample for product formulation.',
      });

      expect(result.error).toBeNull();
      expect(result.data?.product_id).toBe('fbc3ef4f-3cf9-4953-9f17-cb633b947bc4');

      // Verify exact payload passed to database insert
      expect(insertMock).toHaveBeenCalledWith([
        expect.objectContaining({
          full_name: 'Dave Customer',
          email: 'dave@example.com',
          product_id: 'fbc3ef4f-3cf9-4953-9f17-cb633b947bc4',
          product_interest: 'Banana Powder',
          status: 'new',
        }),
      ]);
    });

    it('submits a general enquiry and stores product_id as null', async () => {
      const insertMock = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: 'enq-general',
              product_id: null,
              full_name: 'Eva General',
              email: 'eva@example.com',
              product_interest: null,
              enquiry_type: 'General Question',
              message: 'Question regarding harvest facility visits.',
              status: 'new',
              created_at: new Date().toISOString(),
            },
            error: null,
          }),
        }),
      });

      vi.spyOn(insforge.database, 'from').mockReturnValue({
        insert: insertMock,
      } as unknown as ReturnType<typeof insforge.database.from>);

      const result = await enquiriesRepository.submitEnquiry({
        fullName: 'Eva General',
        email: 'eva@example.com',
        productId: null,
        enquiryType: 'General Question',
        message: 'Question regarding harvest facility visits.',
      });

      expect(result.error).toBeNull();
      expect(result.data?.product_id).toBeNull();

      expect(insertMock).toHaveBeenCalledWith([
        expect.objectContaining({
          full_name: 'Eva General',
          email: 'eva@example.com',
          product_id: null,
          status: 'new',
        }),
      ]);
    });

    it('rejects invalid product reference formats before database call', async () => {
      const result = await enquiriesRepository.submitEnquiry({
        fullName: 'Test User',
        email: 'user@example.com',
        productId: 'invalid-non-uuid-string',
        enquiryType: 'Sample Request',
        message: 'This should fail validation.',
      });

      expect(result.data).toBeNull();
      expect(result.error).toContain('Invalid product reference provided');
    });

    it('displays selected product card in ContactPage when productId is passed via URL', async () => {
      vi.spyOn(productsRepository, 'getPublishedProducts').mockResolvedValue({
        data: [
          {
            id: 'fbc3ef4f-3cf9-4953-9f17-cb633b947bc4',
            slug: 'banana-powder',
            name: 'Banana Powder',
            category: 'Fruit Powder',
            packSize: '100 g',
            image: 'https://cdn.fieldbitez.com/banana.png',
            isPublished: true,
          },
        ],
        error: null,
      });

      render(
        <MemoryRouter initialEntries={['/contact?productId=fbc3ef4f-3cf9-4953-9f17-cb633b947bc4']}>
          <Routes>
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Product-Specific Enquiry')).toBeInTheDocument();
      });

      expect(screen.getByText('Banana Powder')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Make General Enquiry/i })).toBeInTheDocument();
    });
  });

  describe('3. Enquiry Management Workspace & Status Transitions', () => {
    it('renders enquiries with customer details, product thumbnail, and status', async () => {
      vi.spyOn(enquiriesRepository, 'getEnquiriesAdmin').mockResolvedValue({
        data: mockEnquiries,
        error: null,
      });
      vi.spyOn(productsRepository, 'getAllProductsAdmin').mockResolvedValue({
        data: mockProducts,
        error: null,
      });

      render(
        <MemoryRouter initialEntries={['/admin/enquiries']}>
          <Routes>
            <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Alice Botanical')).toBeInTheDocument();
      });

      expect(screen.getByText('Bob Wholesale')).toBeInTheDocument();
      expect(screen.getByText('Carol General')).toBeInTheDocument();

      // Displays general enquiry badge for unassigned enquiry
      expect(screen.getByText('General Enquiry (No Product Assigned)')).toBeInTheDocument();
    });

    it('opens complete enquiry detail modal with status transition options', async () => {
      vi.spyOn(enquiriesRepository, 'getEnquiriesAdmin').mockResolvedValue({
        data: mockEnquiries,
        error: null,
      });
      vi.spyOn(productsRepository, 'getAllProductsAdmin').mockResolvedValue({
        data: mockProducts,
        error: null,
      });

      render(
        <MemoryRouter initialEntries={['/admin/enquiries']}>
          <Routes>
            <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Alice Botanical')).toBeInTheDocument();
      });

      // Open detail modal
      const detailButtons = screen.getAllByRole('button', { name: /Full Details/i });
      fireEvent.click(detailButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Enquiry Record Details')).toBeInTheDocument();
      });

      expect(
        screen.getAllByText('We are requesting 2 sample pouches for smoothie testing.').length
      ).toBeGreaterThan(0);
      expect(screen.getByRole('link', { name: /Compose Email Reply/i })).toHaveAttribute(
        'href',
        expect.stringContaining('mailto:alice@example.com')
      );
    });

    it('updates enquiry status when transition button is clicked', async () => {
      vi.spyOn(enquiriesRepository, 'getEnquiriesAdmin').mockResolvedValue({
        data: [mockEnquiries[0]],
        error: null,
      });
      vi.spyOn(productsRepository, 'getAllProductsAdmin').mockResolvedValue({
        data: mockProducts,
        error: null,
      });

      const updateStatusSpy = vi
        .spyOn(enquiriesRepository, 'updateStatus')
        .mockResolvedValue({ success: true, error: null });

      render(
        <MemoryRouter initialEntries={['/admin/enquiries']}>
          <Routes>
            <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Alice Botanical')).toBeInTheDocument();
      });

      // Click "Reviewed" status transition button using specific aria-label
      const reviewedButton = screen.getByRole('button', { name: /Mark as reviewed/i });
      fireEvent.click(reviewedButton);

      expect(updateStatusSpy).toHaveBeenCalledWith('enq-1', 'reviewed');
    });

    it('handles status transition failure with an error banner', async () => {
      vi.spyOn(enquiriesRepository, 'getEnquiriesAdmin').mockResolvedValue({
        data: [mockEnquiries[0]],
        error: null,
      });
      vi.spyOn(productsRepository, 'getAllProductsAdmin').mockResolvedValue({
        data: mockProducts,
        error: null,
      });

      vi.spyOn(enquiriesRepository, 'updateStatus').mockResolvedValue({
        success: false,
        error: 'Database check constraint violation on status transition',
      });

      render(
        <MemoryRouter initialEntries={['/admin/enquiries']}>
          <Routes>
            <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Alice Botanical')).toBeInTheDocument();
      });

      const reviewedButton = screen.getByRole('button', { name: /Mark as reviewed/i });
      fireEvent.click(reviewedButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Status update failed: Database check constraint violation on status transition/i)
        ).toBeInTheDocument();
      });
    });
  });
});
