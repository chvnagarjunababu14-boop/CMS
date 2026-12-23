import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ContactPage } from '../pages/ContactPage';
import { products } from '../data/products';
import { enquiriesRepository } from '../lib/enquiriesRepository';
import { productsRepository } from '../lib/productsRepository';

describe('Component and UI tests', () => {
  it('renders ProductCard with product details and link', () => {
    const product = products[0]; // Banana Powder
    render(
      <MemoryRouter>
        <ProductCard product={product} />
      </MemoryRouter>
    );

    expect(screen.getByText(product.name)).toBeInTheDocument();
    expect(screen.getByText(product.category)).toBeInTheDocument();
    expect(screen.getByText(product.packSize)).toBeInTheDocument();

    const links = screen.getAllByRole('link', { name: new RegExp(product.name, 'i') });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toHaveAttribute('href', `/products/${product.slug}`);
  });

  it('validates contact form and submits to enquiry repository', async () => {
    vi.spyOn(productsRepository, 'getPublishedProducts').mockResolvedValue({
      data: products,
      error: null,
    });

    vi.spyOn(enquiriesRepository, 'submitEnquiry').mockResolvedValue({
      data: {
        id: 'test-123',
        full_name: 'Alex Morgan',
        email: 'alex@example.com',
        product_interest: null,
        enquiry_type: 'Sample Request',
        message: 'Inquiring about 100g sample packages.',
        status: 'new',
        created_at: new Date().toISOString(),
      },
      error: null,
    });

    render(
      <MemoryRouter>
        <ContactPage />
      </MemoryRouter>
    );

    // Initial database storage notice
    expect(
      screen.getByText(/Direct Database Enquiry Submission/i)
    ).toBeInTheDocument();

    // Submit empty form to trigger validation errors
    const submitButton = screen.getByRole('button', { name: /Submit Enquiry/i });
    fireEvent.click(submitButton);

    expect(screen.getByText(/Please enter your full name/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter your email address/i)).toBeInTheDocument();
    expect(screen.getByText(/Please provide details about your enquiry/i)).toBeInTheDocument();

    // Fill valid data
    const nameInput = screen.getByLabelText(/Full Name/i);
    const emailInput = screen.getByLabelText(/Email Address/i);
    const messageInput = screen.getByLabelText(/Enquiry Details/i);

    fireEvent.change(nameInput, { target: { value: 'Alex Morgan' } });
    fireEvent.change(emailInput, { target: { value: 'alex@example.com' } });
    fireEvent.change(messageInput, { target: { value: 'Inquiring about 100g sample packages.' } });

    fireEvent.click(submitButton);

    // Confirmation screen should appear
    await waitFor(() => {
      expect(screen.getByText(/Enquiry Received/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/alex@example.com/i)).toBeInTheDocument();
  });
});
