import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsRepository } from '../lib/productsRepository';
import { Product } from '../types/product';
import { ProductCard } from '../components/ProductCard';
import { BotanicalHero } from '../components/BotanicalHero';
import {
  ArrowRight,
  Leaf,
  Apple,
  Mail,
  Loader2,
  AlertCircle,
  Coffee,
  Cake,
  UtensilsCrossed,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { BotanicalMarquee } from '../components/BotanicalMarquee';

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRecipe, setActiveRecipe] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      const { data, error: fetchError } = await productsRepository.getPublishedProducts();
      if (!isMounted) return;

      if (fetchError) {
        setError(fetchError);
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const fruitProducts = products.filter((p) => p.category === 'Fruit Powder');
  const vegProducts = products.filter((p) => p.category === 'Vegetable Powder');

  const applications = [
    {
      title: 'Smoothies & drinks',
      desc: 'Instant botanical color and fruit flavour without seed grit or watery dilution.',
      icon: Coffee,
      tag: 'Beverages',
    },
    {
      title: 'Pastry & macarons',
      desc: 'Plant-based pigments for doughs, frostings, and fillings without synthetic dyes or binders.',
      icon: Cake,
      tag: 'Baking',
    },
    {
      title: 'Savory cooking & rubs',
      desc: 'Beetroot, carrot, and spinach powders for deep vegetal flavour and smooth mouthfeel.',
      icon: UtensilsCrossed,
      tag: 'Kitchen',
    },
  ];

  const recipes = [
    {
      name: 'Golden Mango Sunrise Tonic',
      powder: 'Mango Powder',
      slug: 'mango-powder',
      ratio: '1 tsp (5 g)',
      liquid: '250 ml Chilled Oat Milk or Coconut Water',
      pairing: 'Fresh Lime & Ginger',
      notes: 'Naturally vibrant golden yellow hue without artificial food coloring. Smooth dispersion with no grit.',
      color: '#e88219',
      category: 'Drinks',
    },
    {
      name: 'Ruby Velvet Macaron Ganache',
      powder: 'Strawberry Powder',
      slug: 'strawberry-powder',
      ratio: '1.5 tsp (7.5 g)',
      liquid: '150 g White Chocolate & Heavy Cream',
      pairing: 'Vanilla Bean & Flaky Salt',
      notes: 'Bright berry tartness and delicate pink hue that remains stable and vivid without synthetic dyes.',
      color: '#c94b59',
      category: 'Pastry',
    },
    {
      name: 'Mineral Beetroot Artisanal Pasta',
      powder: 'Beetroot Powder',
      slug: 'beetroot-powder',
      ratio: '2 tsp (10 g)',
      liquid: '200 g Semolina Flour & 2 Farm Eggs',
      pairing: 'Brown Butter & Crispy Sage',
      notes: 'Deep magenta dough with authentic vegetal flavour and rich nitric betalains.',
      color: '#8b264b',
      category: 'Savory',
    },
    {
      name: 'Botanical Chlorophyll Cold Foam',
      powder: 'Spinach Powder',
      slug: 'spinach-powder',
      ratio: '0.5 tsp (2.5 g)',
      liquid: '100 ml Sweetened Cold Foam or Coconut Cream',
      pairing: 'Ceremonial Matcha & Cardamom',
      notes: 'Vivid emerald cloud dispersion with a clean vegetal finish and no stringy fibers.',
      color: '#3d6c4e',
      category: 'Barista',
    },
  ];

  return (
    <div className="space-y-24 sm:space-y-32 pb-24">
      {/* 1. Immersive Botanical Hero */}
      <BotanicalHero />

      {/* Framer Commerce Infinite Botanical Marquee Ticker */}
      <BotanicalMarquee />

      {/* 3. Short Introduction to the Product Range */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal variant="fade" delay={150}>
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <p className="text-sm text-forest-700 font-medium">
              Single-origin botanical powders
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-forest-950 leading-tight">
              Whole Plant Harvests, Concentrated with Care.
            </h2>
            <p className="text-forest-800/80 text-base sm:text-lg leading-relaxed">
              Fieldbitez provides concentrated botanical powders sourced directly from select harvests. Dehydrated to preserve authentic aroma and natural colour, sealed into consistent 100&nbsp;g packs with no unnecessary bulking agents.
            </p>
          </div>
        </Reveal>
      </section>

      {/* 4. Six Product Cards using InsForge database repository with Staggered Scroll Animations */}
      <section id="catalogue" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal variant="fade">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 pb-6 border-b border-cream-200">
            <div>
              <div className="text-sm text-forest-700 mb-1.5 flex items-center gap-2 font-medium">
                <span className="w-2 h-2 rounded-full bg-forest-600" />
                <span>Available harvests</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950">
                The Six Botanical Harvests
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-forest-900 hover:text-forest-700 group focus:outline-none focus-visible:underline"
            >
              <span>View Full Catalogue</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-10 h-10 animate-spin text-forest-700 mx-auto mb-3" />
            <p className="text-sm text-forest-700 font-medium">
              Loading botanical harvests...
            </p>
          </div>
        ) : error ? (
          <div className="p-8 rounded-3xl bg-red-50 border border-red-200 text-center text-red-700 text-sm max-w-lg mx-auto">
            <AlertCircle className="w-6 h-6 mx-auto mb-2 text-red-600" />
            <p className="font-medium">Unable to load harvests from backend repository.</p>
            <p className="text-xs text-red-600/80 mt-1">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-cream-200">
            <p className="text-forest-800 font-serif text-lg">No published harvests available at this time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product, idx) => (
              <Reveal key={product.id} delay={((idx % 3) + 1) * 120} variant="fade">
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* 6. Fruit Powder and Vegetable Powder Category Sections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <Reveal variant="fade">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950">
              Categorised Harvests
            </h2>
            <p className="text-sm sm:text-base text-forest-800/80">
              Explore our curated split of orchard fruits and cultivated field vegetables.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Fruit Powder Category Section */}
          <Reveal variant="slide-left" delay={100} className="h-full">
            <div className="h-full bg-white border border-cream-200 rounded-3xl p-8 sm:p-10 shadow-subtle flex flex-col justify-between hover:shadow-card transition-all duration-300">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-cream-100 text-forest-800 flex items-center justify-center">
                    <Apple className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-mono font-bold text-forest-800 bg-cream-50 px-3 py-1 rounded-full border border-cream-200">
                    {fruitProducts.length} Harvests
                  </span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
                  Fruit Powders
                </h3>
                <p className="text-sm text-forest-800/80 leading-relaxed">
                  Clean, ripe fruit selections: Banana, Mango, and Strawberry. Naturally aromatic and sweet, processed to retain vivid color and smooth miscibility.
                </p>
                <div className="pt-2">
                  <ul className="space-y-2 text-xs text-forest-900 font-medium">
                    {fruitProducts.map((p) => (
                      <li key={p.id} className="flex items-center justify-between p-2 rounded-xl bg-cream-50 border border-cream-200/70">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-forest-600" />
                          <span>{p.name}</span>
                        </div>
                        <span className="font-mono text-forest-700 text-[11px]">{p.packSize}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="pt-8">
                <Link
                  to="/products?category=Fruit%20Powder"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-forest-950 hover:text-forest-700 group focus:outline-none focus-visible:underline"
                >
                  <span>Browse Fruit Powders</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Vegetable Powder Category Section */}
          <Reveal variant="slide-right" delay={100} className="h-full">
            <div className="h-full bg-white border border-cream-200 rounded-3xl p-8 sm:p-10 shadow-subtle flex flex-col justify-between hover:shadow-card transition-all duration-300">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-cream-100 text-forest-800 flex items-center justify-center">
                    <Leaf className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-mono font-bold text-forest-800 bg-cream-50 px-3 py-1 rounded-full border border-cream-200">
                    {vegProducts.length} Harvests
                  </span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
                  Vegetable Powders
                </h3>
                <p className="text-sm text-forest-800/80 leading-relaxed">
                  Nutrient-rich field selections: Beetroot, Carrot, and Spinach. Fine botanical millings maintaining deep pigments, clean solubility, and authentic savory notes.
                </p>
                <div className="pt-2">
                  <ul className="space-y-2 text-xs text-forest-900 font-medium">
                    {vegProducts.map((p) => (
                      <li key={p.id} className="flex items-center justify-between p-2 rounded-xl bg-cream-50 border border-cream-200/70">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-forest-600" />
                          <span>{p.name}</span>
                        </div>
                        <span className="font-mono text-forest-700 text-[11px]">{p.packSize}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="pt-8">
                <Link
                  to="/products?category=Vegetable%20Powder"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-forest-950 hover:text-forest-700 group focus:outline-none focus-visible:underline"
                >
                  <span>Browse Vegetable Powders</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Culinary & Formulation Applications Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <Reveal variant="fade">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-sm text-forest-700 font-medium">
              Culinary applications
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950">
              Made for bakers, chefs &amp; makers
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {applications.map((app, idx) => {
            const Icon = app.icon;
            return (
              <Reveal key={app.title} delay={idx * 120} variant="fade" className="h-full">
                <div className="h-full p-8 rounded-3xl bg-white border border-cream-200 shadow-subtle space-y-4 hover:shadow-card transition-shadow duration-300">
                  <div className="w-10 h-10 rounded-lg bg-cream-100 text-forest-700 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-xs text-forest-600 font-medium">
                    {app.tag}
                  </div>
                  <h3 className="font-serif text-xl font-bold text-forest-950">{app.title}</h3>
                  <p className="text-xs text-forest-800/80 leading-relaxed">{app.desc}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Interactive Formulation Ratio Guide */}
        <Reveal variant="scale" delay={100}>
          <div className="bg-cream-100/70 border border-cream-200/90 rounded-3xl p-6 sm:p-10 space-y-6 shadow-subtle">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cream-200/80 pb-5">
              <div>
                <span className="text-sm text-forest-600 font-medium block mb-1">
                  Measure by the scoop
                </span>
                <h3 className="font-serif text-2xl font-bold text-forest-950">
                  Recommended Formulation Ratios
                </h3>
              </div>
              {/* Recipe Tabs — small tags, pills OK */}
              <div className="flex flex-wrap items-center gap-1.5">
                {recipes.map((r, idx) => (
                  <button
                    key={r.name}
                    type="button"
                    onClick={() => setActiveRecipe(idx)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                      idx === activeRecipe
                        ? 'bg-forest-900 text-cream-100 shadow-xs'
                        : 'bg-white/80 text-forest-800 hover:bg-white border border-cream-200'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: r.color }}
                    />
                    <span>{r.powder.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Active Formulation Spotlight */}
            {recipes[activeRecipe] && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-2xl p-6 sm:p-8 border border-cream-200/90 shadow-2xs">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: recipes[activeRecipe].color }}
                    />
                    <span className="text-sm text-forest-600 font-medium">
                      {recipes[activeRecipe].category}
                    </span>
                  </div>
                  <h4 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
                    {recipes[activeRecipe].name}
                  </h4>
                  <p className="text-sm text-forest-800/80 leading-relaxed font-light">
                    {recipes[activeRecipe].notes}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/products/${recipes[activeRecipe].slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-900 text-cream-100 text-sm font-semibold hover:bg-forest-800 transition-all shadow-xs"
                    >
                      <span>View {recipes[activeRecipe].powder}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-xl bg-cream-50 border border-cream-200/80 space-y-1">
                    <span className="text-xs text-forest-600 font-medium block">
                      Recommended ratio
                    </span>
                    <span className="text-sm font-bold text-forest-950 block">
                      {recipes[activeRecipe].ratio}
                    </span>
                    <span className="text-[11px] text-forest-700/70 block">Per single serving</span>
                  </div>
                  <div className="p-4 rounded-xl bg-cream-50 border border-cream-200/80 space-y-1">
                    <span className="text-xs text-forest-600 font-medium block">
                      Base liquid
                    </span>
                    <span className="text-xs font-bold text-forest-950 block truncate">
                      {recipes[activeRecipe].liquid.split('&')[0]}
                    </span>
                    <span className="text-[11px] text-forest-700/70 block">Mixes cold</span>
                  </div>
                  <div className="col-span-2 p-4 rounded-xl bg-forest-50/70 border border-cream-200/80 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-xs text-forest-700 font-medium block">
                        Suggested pairing
                      </span>
                      <span className="text-xs font-semibold text-forest-950 block">
                        {recipes[activeRecipe].pairing}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-white text-forest-900 border border-cream-200">
                      No bulking agents
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </section>


      {/* 9. Enquire-to-Order Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal variant="scale" delay={100}>
          <div className="bg-white border border-cream-200 rounded-3xl p-8 sm:p-16 text-center shadow-subtle space-y-6 hover:shadow-card transition-shadow duration-300">
            <div className="w-14 h-14 rounded-xl bg-forest-100 text-forest-900 mx-auto flex items-center justify-center">
              <Mail className="w-7 h-7 text-forest-700" aria-hidden="true" />
            </div>
            <div className="space-y-3">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950">
                Enquire to Order
              </h2>
              <p className="max-w-xl mx-auto text-forest-800/80 text-sm sm:text-base leading-relaxed">
                Connect with our team to enquire about sample batches, pack specifications, or direct distribution for our 100&nbsp;g botanical powders.
              </p>
            </div>
            <div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-9 py-4 rounded-xl bg-forest-900 text-cream-100 font-semibold text-sm hover:bg-forest-800 transition-all duration-200 shadow-subtle hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                <span>Submit Enquiry</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
