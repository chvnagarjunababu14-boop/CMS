import { Product } from '../types/product';
import bananaImg from '../../images/product-banana-concept.png';
import beetrootImg from '../../images/product-beetroot-concept.png';
import carrotImg from '../../images/product-carrot-concept.png';
import mangoImg from '../../images/product-mango-concept.png';
import spinachImg from '../../images/product-spinach-concept.png';
import strawberryImg from '../../images/product-strawberry-concept.png';

export const products: Product[] = [
  {
    id: 'prod-banana',
    slug: 'banana-powder',
    name: 'Banana Powder',
    category: 'Fruit Powder',
    packSize: '100 g',
    image: bananaImg,
  },
  {
    id: 'prod-beetroot',
    slug: 'beetroot-powder',
    name: 'Beetroot Powder',
    category: 'Vegetable Powder',
    packSize: '100 g',
    image: beetrootImg,
  },
  {
    id: 'prod-carrot',
    slug: 'carrot-powder',
    name: 'Carrot Powder',
    category: 'Vegetable Powder',
    packSize: '100 g',
    image: carrotImg,
  },
  {
    id: 'prod-mango',
    slug: 'mango-powder',
    name: 'Mango Powder',
    category: 'Fruit Powder',
    packSize: '100 g',
    image: mangoImg,
  },
  {
    id: 'prod-spinach',
    slug: 'spinach-powder',
    name: 'Spinach Powder',
    category: 'Vegetable Powder',
    packSize: '100 g',
    image: spinachImg,
  },
  {
    id: 'prod-strawberry',
    slug: 'strawberry-powder',
    name: 'Strawberry Powder',
    category: 'Fruit Powder',
    packSize: '100 g',
    image: strawberryImg,
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(category?: string): Product[] {
  if (!category || category === 'All') {
    return products;
  }
  return products.filter((p) => p.category === category);
}
