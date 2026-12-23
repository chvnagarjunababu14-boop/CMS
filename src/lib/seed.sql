-- Seed the six verified Fieldbitez botanical products into the InsForge database
INSERT INTO public.products (name, slug, category, pack_size, image_url, image_key, description, is_published)
VALUES
(
  'Banana Powder',
  'banana-powder',
  'Fruit Powder',
  '100 g',
  'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/product-banana-concept.png',
  'product-banana-concept.png',
  'Pure banana fruit harvest, dehydrated and milled into fine botanical powder with natural sweetness.',
  true
),
(
  'Beetroot Powder',
  'beetroot-powder',
  'Vegetable Powder',
  '100 g',
  'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/product-beetroot-concept.png',
  'product-beetroot-concept.png',
  'Deep ruby beetroot botanical powder retaining rich natural pigments and earthy botanical profile.',
  true
),
(
  'Carrot Powder',
  'carrot-powder',
  'Vegetable Powder',
  '100 g',
  'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/product-carrot-concept.png',
  'product-carrot-concept.png',
  'Vibrant field carrot powder offering natural carotenoids and concentrated botanical essence.',
  true
),
(
  'Mango Powder',
  'mango-powder',
  'Fruit Powder',
  '100 g',
  'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/product-mango-concept.png',
  'product-mango-concept.png',
  'Golden ripe mango harvest gently dried to protect natural fruit aroma and versatile miscibility.',
  true
),
(
  'Spinach Powder',
  'spinach-powder',
  'Vegetable Powder',
  '100 g',
  'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/product-spinach-concept.png',
  'product-spinach-concept.png',
  'Intense botanical green spinach leaf powder milled for smooth blending and recipe enrichment.',
  true
),
(
  'Strawberry Powder',
  'strawberry-powder',
  'Fruit Powder',
  '100 g',
  'https://jzb7mguq.us-east.insforge.app/api/storage/buckets/products/objects/product-strawberry-concept.png',
  'product-strawberry-concept.png',
  'Dehydrated strawberry harvest with genuine berry aroma and fine micronized particle size.',
  true
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  pack_size = EXCLUDED.pack_size,
  image_url = EXCLUDED.image_url,
  image_key = EXCLUDED.image_key,
  description = EXCLUDED.description,
  is_published = EXCLUDED.is_published,
  updated_at = now();
