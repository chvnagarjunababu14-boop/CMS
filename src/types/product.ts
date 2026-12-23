export type ProductCategory = 'Fruit Powder' | 'Vegetable Powder';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  packSize: string;
  image: string;
  imageKey?: string;
  description?: string;
  isPublished?: boolean;
}
