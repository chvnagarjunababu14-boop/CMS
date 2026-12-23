import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { RootLayout } from '../layouts/RootLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';

import { HomePage } from '../pages/HomePage';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { AboutPage } from '../pages/AboutPage';
import { ContactPage } from '../pages/ContactPage';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminProductsPage } from '../pages/admin/AdminProductsPage';

import { products } from '../data/products';
import { productsRepository } from '../lib/productsRepository';

function renderWithRouter(initialEntry: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/:slug" element={<ProductDetailPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
          </Route>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/products" replace />} />
            <Route path="products" element={<AdminProductsPage />} />
          </Route>
          <Route path="*" element={<div>Page Not Found</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Public Routes and Product Link Verification (Phase 3)', () => {
  beforeEach(() => {
    vi.spyOn(productsRepository, 'getPublishedProducts').mockResolvedValue({
      data: products,
      error: null,
    });

    vi.spyOn(productsRepository, 'getProductBySlug').mockImplementation(async (slug: string) => {
      const p = products.find((item) => item.slug === slug);
      return { data: p || null, error: null };
    });
  });

  it('renders Route / (Homepage) with premium botanical hero copy and CTAs', async () => {
    renderWithRouter('/');

    // 1. Hero Heading
    expect(
      screen.getByRole('heading', { level: 1, name: /Banana Powder/i })
    ).toBeInTheDocument();

    // 2. Supporting text — concrete product claim + brand in hero
    expect(
      screen.getByText(/Botanical powders for bakers, chefs, and makers/i)
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Fieldbitez Hero Showcase/i)
    ).toBeInTheDocument();

    // 3. Primary CTA: “Explore Our Range” -> /products
    const exploreCta = screen.getByRole('link', { name: /Explore Our Range/i });
    expect(exploreCta).toBeInTheDocument();
    expect(exploreCta).toHaveAttribute('href', '/products');

    // 4. Secondary CTA section + enquire link -> /contact
    expect(
      screen.getByRole('heading', { name: /Enquire to Order/i })
    ).toBeInTheDocument();
    const enquireCta = screen.getByRole('link', { name: /Submit Enquiry/i });
    expect(enquireCta).toBeInTheDocument();
    expect(enquireCta).toHaveAttribute('href', '/contact');

    // 5. Short introduction section
    expect(
      screen.getByText(/Whole Plant Harvests, Concentrated with Care\./i)
    ).toBeInTheDocument();

    // 6. Six product cards
    expect(screen.getByText(/The Six Botanical Harvests/i)).toBeInTheDocument();

    // 7. Verify product cards render after async load
    await waitFor(() => {
      expect(screen.getAllByText('Banana Powder').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('renders Route /products (Catalogue) with all six products', async () => {
    renderWithRouter('/products');
    expect(
      screen.getByRole('heading', { level: 1, name: /Pure Fruit & Vegetable Powders/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      products.forEach((product) => {
        expect(
          screen.getByRole('heading', { level: 3, name: product.name })
        ).toBeInTheDocument();
      });
    });
  });

  it('renders Route /about with factual company content', () => {
    renderWithRouter('/about');
    expect(
      screen.getByRole('heading', { level: 1, name: /About Fieldbitez/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Standardized 100 g Packs/i)).toBeInTheDocument();
  });

  it('renders Route /contact with database notice and form', () => {
    renderWithRouter('/contact');
    expect(
      screen.getByRole('heading', { level: 1, name: /Contact & Enquiry/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/Direct Database Enquiry Submission/i);
  });

  it('renders Route /admin/login with admin sign in form', () => {
    renderWithRouter('/admin/login');
    expect(
      screen.getByRole('heading', { level: 1, name: /Fieldbitez CMS/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Admin Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users from /admin/products to /admin/login', async () => {
    renderWithRouter('/admin/products');
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Fieldbitez CMS/i })
      ).toBeInTheDocument();
    });
  });

  it('renders 404 for unknown route', () => {
    renderWithRouter('/unknown-route');
    expect(screen.getByText('Page Not Found')).toBeInTheDocument();
  });

  describe('Verifying all 6 individual product detail links', () => {
    products.forEach((product) => {
      it(`renders product detail route for ${product.name} (/products/${product.slug})`, async () => {
        renderWithRouter(`/products/${product.slug}`);

        await waitFor(() => {
          expect(
            screen.getByRole('heading', { level: 1, name: product.name })
          ).toBeInTheDocument();
        });

        // Check category badge
        const badges = screen.getAllByText(product.category);
        expect(badges.length).toBeGreaterThan(0);

        // Check 100 g pack size
        const packSizeElements = screen.getAllByText(new RegExp(product.packSize, 'i'));
        expect(packSizeElements.length).toBeGreaterThan(0);

        // Check image alt attribute
        const image = screen.getByAltText(new RegExp(product.name, 'i'));
        expect(image).toBeInTheDocument();

        // Check enquiry CTA button
        const detailCta = screen.getByRole('link', {
          name: new RegExp(`Enquire About ${product.name}`, 'i'),
        });
        expect(detailCta).toBeInTheDocument();
        expect(detailCta).toHaveAttribute(
          'href',
          `/contact?productId=${product.id}&product=${encodeURIComponent(product.name)}`
        );
      });
    });
  });
});
