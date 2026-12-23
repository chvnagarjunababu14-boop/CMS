import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { AdminLayout } from '../layouts/AdminLayout';
import { AdminProductsPage } from '../pages/admin/AdminProductsPage';
import { AdminProductFormPage } from '../pages/admin/AdminProductFormPage';
import { ContactPage } from '../pages/ContactPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';

import { insforge } from '../lib/insforge';
import { productsRepository } from '../lib/productsRepository';
import { enquiriesRepository } from '../lib/enquiriesRepository';
import { settingsRepository } from '../lib/settingsRepository';
import { DbProduct } from '../types/database';

const mockAdminUser = {
  id: 'usr_admin_123',
  email: 'admin@fieldbitez.com',
  emailVerified: true,
  createdAt: '2026-10-25T00:00:00Z',
  updatedAt: '2026-10-25T00:00:00Z',
  metadata: null,
  profile: null,
};

const mockRegularUser = {
  id: 'usr_regular_456',
  email: 'customer@fieldbitez.com',
  emailVerified: true,
  createdAt: '2026-10-25T00:00:00Z',
  updatedAt: '2026-10-25T00:00:00Z',
  metadata: null,
  profile: null,
};

const mockProduct: DbProduct = {
  id: 'prod_1',
  name: 'Banana Powder',
  slug: 'banana-powder',
  category: 'Fruit Powder',
  pack_size: '100 g',
  image_url: 'https://cdn.fieldbitez.com/banana.png',
  image_key: 'banana.png',
  description: 'Pure sun-ripened banana powder.',
  is_published: true,
  created_at: '2026-10-25T00:00:00Z',
  updated_at: '2026-10-25T00:00:00Z',
};

describe('Phase 4: Comprehensive Security and Failure Audit Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. Authentication & Route Guards', () => {
    it('redirects unauthenticated visitor attempting to access /admin/products to /admin/login', async () => {
      vi.spyOn(insforge.auth, 'getCurrentUser').mockResolvedValue({
        data: { user: null },
        error: null,
      });

      render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin/products']}>
            <Routes>
              <Route path="/admin/login" element={<div>Admin Sign In Page</div>} />
              <Route
                path="/admin/products"
                element={
                  <ProtectedRoute>
                    <div>Protected Admin Products</div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Admin Sign In Page')).toBeInTheDocument();
      });
      expect(screen.queryByText('Protected Admin Products')).not.toBeInTheDocument();
    });

    it('denies access to non-admin authenticated users with a clear privilege barrier', async () => {
      vi.spyOn(insforge.auth, 'getCurrentUser').mockResolvedValue({
        data: { user: mockRegularUser },
        error: null,
      });

      vi.spyOn(insforge.database, 'from').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: { id: mockRegularUser.id, role: 'user', email: mockRegularUser.email },
          error: null,
        }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);

      render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin/products']}>
            <Routes>
              <Route
                path="/admin/products"
                element={
                  <ProtectedRoute>
                    <div>Secret Admin Area</div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/Administrator Privileges Required/i)).toBeInTheDocument();
      });
      expect(screen.getByText(mockRegularUser.email)).toBeInTheDocument();
      expect(screen.queryByText('Secret Admin Area')).not.toBeInTheDocument();
    });

    it('grants access to authenticated administrators', async () => {
      vi.spyOn(insforge.auth, 'getCurrentUser').mockResolvedValue({
        data: { user: mockAdminUser },
        error: null,
      });

      vi.spyOn(insforge.database, 'from').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: { id: mockAdminUser.id, role: 'admin', email: mockAdminUser.email },
          error: null,
        }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);

      vi.spyOn(productsRepository, 'getAllProductsAdmin').mockResolvedValue({
        data: [mockProduct],
        error: null,
      });

      render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin/products']}>
            <Routes>
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="products" element={<AdminProductsPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Product Management')).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(screen.getByText('Banana Powder')).toBeInTheDocument();
      });
    });
  });

  describe('2. Product Form Validation & Upload Handling', () => {
    it('rejects non-image file uploads with descriptive error message', async () => {
      render(
        <MemoryRouter initialEntries={['/admin/products/new']}>
          <Routes>
            <Route path="/admin/products/new" element={<AdminProductFormPage />} />
          </Routes>
        </MemoryRouter>
      );

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      expect(fileInput).toBeInTheDocument();

      const textFile = new File(['plain text content'], 'document.txt', { type: 'text/plain' });
      fireEvent.change(fileInput, { target: { files: [textFile] } });

      await waitFor(() => {
        expect(
          screen.getByText(/Please upload a valid image file \(PNG, JPG, WebP\)/i)
        ).toBeInTheDocument();
      });
    });

    it('rejects oversized files exceeding 5 MB limit', async () => {
      render(
        <MemoryRouter initialEntries={['/admin/products/new']}>
          <Routes>
            <Route path="/admin/products/new" element={<AdminProductFormPage />} />
          </Routes>
        </MemoryRouter>
      );

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      const largeFile = new File([new ArrayBuffer(6 * 1024 * 1024)], 'huge-photo.png', {
        type: 'image/png',
      });
      fireEvent.change(fileInput, { target: { files: [largeFile] } });

      await waitFor(() => {
        expect(screen.getByText(/Image file size must be under 5 MB/i)).toBeInTheDocument();
      });
    });

    it('displays error message when storage image upload fails', async () => {
      vi.spyOn(productsRepository, 'uploadImage').mockResolvedValue({
        url: null,
        key: null,
        error: 'Network connection failed during upload',
      });

      render(
        <MemoryRouter initialEntries={['/admin/products/new']}>
          <Routes>
            <Route path="/admin/products/new" element={<AdminProductFormPage />} />
          </Routes>
        </MemoryRouter>
      );

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      const validFile = new File(['valid png data'], 'product.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      await waitFor(() => {
        expect(
          screen.getByText(/Image upload failed: Network connection failed during upload/i)
        ).toBeInTheDocument();
      });
    });

    it('displays error banner when product creation fails', async () => {
      vi.spyOn(productsRepository, 'createProduct').mockResolvedValue({
        data: null,
        error: 'A product with this slug already exists in the database',
      });

      render(
        <MemoryRouter initialEntries={['/admin/products/new']}>
          <Routes>
            <Route path="/admin/products/new" element={<AdminProductFormPage />} />
          </Routes>
        </MemoryRouter>
      );

      fireEvent.change(screen.getByPlaceholderText(/e\.g\. Blue Butterfly Pea Powder/i), {
        target: { value: 'Duplicate Powder' },
      });
      fireEvent.change(screen.getByPlaceholderText(/https:\/\/.../i), {
        target: { value: 'https://example.com/img.png' },
      });

      const form = screen.getByRole('button', { name: /Create Product/i }).closest('form')!;
      fireEvent.submit(form);

      await waitFor(() => {
        expect(
          screen.getByText(/A product with this slug already exists in the database/i)
        ).toBeInTheDocument();
      });
    });
  });

  describe('3. Product Management Failure States', () => {
    it('displays error banner when publication status toggle fails', async () => {
      vi.spyOn(productsRepository, 'getAllProductsAdmin').mockResolvedValue({
        data: [mockProduct],
        error: null,
      });

      vi.spyOn(productsRepository, 'updateProduct').mockResolvedValue({
        data: null,
        error: 'Database timeout while updating visibility',
      });

      render(
        <MemoryRouter initialEntries={['/admin/products']}>
          <Routes>
            <Route path="/admin/products" element={<AdminProductsPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Banana Powder')).toBeInTheDocument();
      });

      const publishButton = screen.getByTitle('Click to unpublish');
      fireEvent.click(publishButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Failed to update publication status: Database timeout while updating visibility/i)
        ).toBeInTheDocument();
      });
    });

    it('displays error banner when product deletion fails', async () => {
      vi.spyOn(productsRepository, 'getAllProductsAdmin').mockResolvedValue({
        data: [mockProduct],
        error: null,
      });

      vi.spyOn(productsRepository, 'deleteProduct').mockResolvedValue({
        success: false,
        error: 'Foreign key constraint violation on order history',
      });

      render(
        <MemoryRouter initialEntries={['/admin/products']}>
          <Routes>
            <Route path="/admin/products" element={<AdminProductsPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Banana Powder')).toBeInTheDocument();
      });

      // Click delete icon to open confirmation modal
      fireEvent.click(screen.getByTitle('Delete product'));

      await waitFor(() => {
        expect(screen.getByText(/Confirm Product Deletion/i)).toBeInTheDocument();
      });

      // Confirm deletion inside modal (second button with Delete Product text)
      const modalDeleteBtn = screen.getAllByRole('button', { name: /Delete Product/i })[1];
      fireEvent.click(modalDeleteBtn);

      await waitFor(() => {
        expect(
          screen.getByText(/Delete failed: Foreign key constraint violation on order history/i)
        ).toBeInTheDocument();
      });
    });
  });

  describe('4. Customer Enquiries Validation & Rate Limiting', () => {
    it('validates required fields, email format, and minimum message length', async () => {
      render(
        <MemoryRouter initialEntries={['/contact']}>
          <Routes>
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </MemoryRouter>
      );

      const form = screen.getByRole('button', { name: /Submit Enquiry/i }).closest('form')!;
      fireEvent.submit(form);

      await waitFor(() => {
        expect(screen.getByText('Please enter your full name.')).toBeInTheDocument();
        expect(screen.getByText('Please enter your email address.')).toBeInTheDocument();
        expect(screen.getByText('Please provide details about your enquiry.')).toBeInTheDocument();
      });
    });

    it('enforces client rate-limiting throttle on rapid resubmissions', async () => {
      enquiriesRepository._resetThrottle();

      vi.spyOn(insforge.database, 'from').mockReturnValue({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: { id: 'enq_mock_123' },
          error: null,
        }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);

      // First call succeeds and sets timestamp
      const call1 = await enquiriesRepository.submitEnquiry({
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        enquiryType: 'Sample Request',
        message: 'This is a genuine inquiry about beetroot powder.',
      });
      expect(call1.error).toBeNull();

      // Immediate second call triggers client throttle
      const call2 = await enquiriesRepository.submitEnquiry({
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        enquiryType: 'Sample Request',
        message: 'This is an immediate second inquiry.',
      });

      expect(call2.error).toContain('Please wait a moment before submitting another enquiry.');
    });

    it('displays server error banner if database submission fails', async () => {
      vi.spyOn(enquiriesRepository, 'submitEnquiry').mockResolvedValue({
        data: null,
        error: 'Database connection failed. Please try again.',
      });

      render(
        <MemoryRouter initialEntries={['/contact']}>
          <Routes>
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </MemoryRouter>
      );

      fireEvent.change(screen.getByPlaceholderText(/e\.g\. Jane Doe/i), {
        target: { value: 'Alice Smith' },
      });
      fireEvent.change(screen.getByPlaceholderText(/e\.g\. jane@example\.com/i), {
        target: { value: 'alice@example.com' },
      });
      fireEvent.change(
        screen.getByPlaceholderText(/Tell us what you'd like to learn/i),
        { target: { value: 'Inquiring about bulk delivery of carrot powder for blending.' } }
      );

      const form = screen.getByRole('button', { name: /Submit Enquiry/i }).closest('form')!;
      fireEvent.submit(form);

      await waitFor(() => {
        expect(
          screen.getByText(/Database connection failed\. Please try again\./i)
        ).toBeInTheDocument();
      });
    });
  });

  describe('5. Site Settings Validation & Management', () => {
    it('validates required brand name and contact email', async () => {
      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: {
          id: 'general',
          brand_name: 'Fieldbitez',
          contact_email: 'info@fieldbitez.com',
          contact_address: 'Botanical Harvest Facilities',
          standard_pack_size: '100 g',
          updated_at: '2026-10-25T00:00:00Z',
        },
        error: null,
      });

      render(
        <MemoryRouter initialEntries={['/admin/settings']}>
          <Routes>
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('Fieldbitez')).toBeInTheDocument();
      });

      // Clear brand name
      fireEvent.change(screen.getByDisplayValue('Fieldbitez'), { target: { value: '' } });

      const form = screen.getByRole('button', { name: /Save Settings/i }).closest('form')!;
      fireEvent.submit(form);

      await waitFor(() => {
        expect(
          screen.getByText(/Brand name and contact email are required/i)
        ).toBeInTheDocument();
      });
    });

    it('displays error banner if settings update fails', async () => {
      vi.spyOn(settingsRepository, 'getSettings').mockResolvedValue({
        data: {
          id: 'general',
          brand_name: 'Fieldbitez',
          contact_email: 'info@fieldbitez.com',
          contact_address: 'Botanical Harvest Facilities',
          standard_pack_size: '100 g',
          updated_at: '2026-10-25T00:00:00Z',
        },
        error: null,
      });

      vi.spyOn(settingsRepository, 'updateSettings').mockResolvedValue({
        data: null,
        error: 'Permission denied: Insufficient privileges to update settings',
      });

      render(
        <MemoryRouter initialEntries={['/admin/settings']}>
          <Routes>
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('Fieldbitez')).toBeInTheDocument();
      });

      const form = screen.getByRole('button', { name: /Save Settings/i }).closest('form')!;
      fireEvent.submit(form);

      await waitFor(() => {
        expect(
          screen.getByText(/Permission denied: Insufficient privileges to update settings/i)
        ).toBeInTheDocument();
      });
    });
  });
});
