import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { products } from '../data/products';
import { useSiteSettings } from '../context/SettingsContext';
import { productsRepository } from '../lib/productsRepository';
import { Product } from '../types/product';
import bananaProductImg from '../../images/product-banana-concept.png';

export const BotanicalHero: React.FC = () => {
  const [featuredProduct, setFeaturedProduct] = useState<Product | null>(null);
  const { settings } = useSiteSettings();

  // Fetch featured product if ID is set in CMS settings
  useEffect(() => {
    if (settings.featured_product_id) {
      productsRepository.getPublishedProducts().then(({ data }) => {
        if (data) {
          const match = data.find((p) => p.id === settings.featured_product_id);
          if (match) setFeaturedProduct(match);
        }
      });
    }
  }, [settings.featured_product_id]);

  const currentProduct =
    featuredProduct ||
    products.find((p) => p.slug === 'banana-powder') ||
    products[0];

  const currentImage = featuredProduct?.image || bananaProductImg;

  const scrollToCatalogue = () => {
    const elem = document.getElementById('catalogue');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: window.innerHeight * 0.95, behavior: 'smooth' });
    }
  };

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-b from-[#113630] via-[#21483d] to-[#8ea797] text-white min-h-[92vh] lg:min-h-screen flex flex-col justify-between pt-24 pb-8 sm:pb-12 px-6 sm:px-12 lg:px-16 border-b border-forest-900/30"
      aria-label="Fieldbitez Hero Showcase"
    >
      {/* 2. Main Content Grid: Responsive Left Copy + Center/Right Product */}
      <div className="relative z-10 w-full flex-1 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12 py-4 sm:py-8 my-auto">
        {/* Lower-Left Editorial Copy & CTA */}
        <div className="order-2 lg:order-1 max-w-lg space-y-4 text-center lg:text-left">
          <div className="space-y-3 animate-fade-up">
            <p className="font-serif text-2xl sm:text-3xl text-cream-100/95 font-normal tracking-tight">
              Fieldbitez
            </p>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-normal tracking-tight text-white leading-[1.05] drop-shadow-sm text-balance">
              {currentProduct?.name || 'Banana Powder'}
            </h1>

            <p className="text-sm sm:text-base text-cream-100/90 font-medium font-sans leading-relaxed max-w-md mx-auto lg:mx-0">
              Botanical powders for bakers, chefs, and makers — single-ingredient fruit and vegetable millings in 100&nbsp;g packs.
            </p>
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-4">
            <Link
              to="/products"
              className="group inline-flex items-center gap-2.5 px-6 py-2.5 sm:px-7 sm:py-3 rounded-xl border border-white/75 bg-white/10 hover:bg-white/25 hover:border-white text-white text-xs sm:text-sm font-medium tracking-wide backdrop-blur-xs transition-all duration-300 hover:scale-105 active:scale-95 shadow-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Explore Our Range</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Central Product Photography Showcase */}
        <div className="order-1 lg:order-2 flex-1 flex items-center justify-center lg:justify-center xl:pr-12 pointer-events-none select-none">
          <div className="relative">
            <div className="relative group">
              <div className="relative rounded-3xl p-2 bg-gradient-to-br from-white/20 via-white/10 to-transparent backdrop-blur-xs shadow-[-25px_35px_50px_rgba(15,34,25,0.45)] border border-white/25">
                <img
                  src={currentImage}
                  alt={`${currentProduct?.name || 'Banana Powder'} Packaging`}
                  className="max-h-[36vh] sm:max-h-[48vh] lg:max-h-[64vh] xl:max-h-[72vh] w-auto rounded-2xl object-cover filter contrast-[1.02] brightness-[1.01] transition-all duration-700"
                />
              </div>

              {/* Minimal harvest badge — small tag pill OK */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-forest-950/85 backdrop-blur-md border border-white/20 text-[10px] font-mono tracking-wide text-cream-100 whitespace-nowrap shadow-elevated">
                {currentProduct?.category} &bull; {currentProduct?.packSize}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Scroll-Down Indicator */}
      <div className="relative z-10 w-full flex items-center justify-center pt-4 sm:pt-6 pointer-events-auto">
        <button
          type="button"
          onClick={scrollToCatalogue}
          className="group flex items-center gap-2 p-2.5 px-4 rounded-xl text-white/80 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-xs border border-white/20 text-xs font-medium tracking-wide transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Scroll down to catalogue"
          title="Scroll down to botanical catalogue"
        >
          <span>Scroll to Catalogue</span>
          <ArrowDown className="w-4 h-4 stroke-[1.5] group-hover:translate-y-0.5 transition-transform" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
