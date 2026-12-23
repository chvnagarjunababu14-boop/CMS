import { describe, it, expect } from 'vitest';
import { products, getProductBySlug, getProductsByCategory } from '../data/products';

describe('Product Catalogue Data Integrity', () => {
  it('contains exactly six products', () => {
    expect(products).toHaveLength(6);
  });

  it('contains all required product names', () => {
    const names = products.map((p) => p.name).sort();
    expect(names).toEqual([
      'Banana Powder',
      'Beetroot Powder',
      'Carrot Powder',
      'Mango Powder',
      'Spinach Powder',
      'Strawberry Powder',
    ]);
  });

  it('all products have pack size 100 g', () => {
    products.forEach((product) => {
      expect(product.packSize).toBe('100 g');
    });
  });

  it('all products have valid categories', () => {
    const validCategories = ['Fruit Powder', 'Vegetable Powder'];
    products.forEach((product) => {
      expect(validCategories).toContain(product.category);
    });
  });

  it('has unique ids and slugs', () => {
    const ids = new Set(products.map((p) => p.id));
    const slugs = new Set(products.map((p) => p.slug));
    expect(ids.size).toBe(6);
    expect(slugs.size).toBe(6);
  });

  it('has associated image assets for every product', () => {
    products.forEach((product) => {
      expect(typeof product.image).toBe('string');
      expect(product.image.length).toBeGreaterThan(0);
    });
  });

  it('retrieves products by slug correctly', () => {
    const mango = getProductBySlug('mango-powder');
    expect(mango).toBeDefined();
    expect(mango?.name).toBe('Mango Powder');
    expect(mango?.category).toBe('Fruit Powder');

    const missing = getProductBySlug('non-existent');
    expect(missing).toBeUndefined();
  });

  it('filters products by category correctly', () => {
    const fruits = getProductsByCategory('Fruit Powder');
    const vegetables = getProductsByCategory('Vegetable Powder');

    expect(fruits).toHaveLength(3);
    expect(vegetables).toHaveLength(3);
    expect(getProductsByCategory('All')).toHaveLength(6);
  });
});
