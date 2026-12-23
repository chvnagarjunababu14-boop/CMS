import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  PackageCheck,
  Layers,
  ArrowRight,
  Award,
  Sparkles,
  Droplets,
  Wind,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';

export const AboutPage: React.FC = () => {
  return (
    <div className="py-12 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <Reveal variant="fade">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <p className="text-sm text-forest-700 font-medium">
              Botanical craft &amp; sourcing
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-forest-950 leading-tight">
              About Fieldbitez
            </h1>
            <p className="text-forest-800/80 text-base sm:text-lg leading-relaxed">
              Fieldbitez is dedicated to producing concentrated fruit and vegetable powders from real produce, packaged in clean 100&nbsp;g formats.
            </p>
          </div>
        </Reveal>

        {/* Core Principles Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Reveal delay={100} variant="fade" className="h-full">
            <div className="h-full bg-white border border-cream-200 rounded-3xl p-8 space-y-4 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-cream-100 text-forest-800 flex items-center justify-center">
                <PackageCheck className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-forest-950">
                Standardized 100 g Packs
              </h2>
              <p className="text-sm text-forest-800/80 leading-relaxed font-light">
                Every harvest is measured and packaged in uniform 100&nbsp;g portions. This provides consistent handling, precise recipe measurement, and controlled freshness for each batch.
              </p>
            </div>
          </Reveal>

          <Reveal delay={200} variant="fade" className="h-full">
            <div className="h-full bg-white border border-cream-200 rounded-3xl p-8 space-y-4 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-cream-100 text-forest-800 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-forest-950">
                Fruit &amp; Vegetable Balance
              </h2>
              <p className="text-sm text-forest-800/80 leading-relaxed font-light">
                Our initial collection includes three fruit powders (Banana, Mango, Strawberry) and three vegetable powders (Beetroot, Carrot, Spinach), offering versatile botanical options.
              </p>
            </div>
          </Reveal>

          <Reveal delay={300} variant="fade" className="h-full">
            <div className="h-full bg-white border border-cream-200 rounded-3xl p-8 space-y-4 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-cream-100 text-forest-800 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-forest-950">
                Purity in Processing
              </h2>
              <p className="text-sm text-forest-800/80 leading-relaxed font-light">
                We focus on thorough moisture removal followed by uniform botanical milling. The result is pure, vibrant powders reflecting the natural characteristics of the original produce.
              </p>
            </div>
          </Reveal>
        </div>


        {/* Quality Commitments Grid */}
        <div className="bg-white border border-cream-200 rounded-3xl p-8 sm:p-12 shadow-subtle space-y-8">
          <div className="space-y-2 text-center max-w-xl mx-auto">
            <p className="text-sm text-forest-700 font-medium">
              Quality commitments
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
              Four Purity Guarantees
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start gap-4 p-5 rounded-2xl bg-cream-50 border border-cream-200/80">
              <div className="w-10 h-10 rounded-xl bg-forest-900 text-cream-100 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-forest-950 text-sm">100% Single-Ingredient</h3>
                <p className="text-xs text-forest-800/80 leading-relaxed">
                  Only the named fruit or vegetable goes into the pouch. Never cut with corn maltodextrin, silica, or starches.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-2xl bg-cream-50 border border-cream-200/80">
              <div className="w-10 h-10 rounded-xl bg-forest-900 text-cream-100 flex items-center justify-center shrink-0">
                <Wind className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-forest-950 text-sm">Gentle Thermal Dehydration</h3>
                <p className="text-xs text-forest-800/80 leading-relaxed">
                  Low-temperature gentle air drying preserves authentic botanical aromas, vivid polyphenols, and delicate cell nutrients.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-2xl bg-cream-50 border border-cream-200/80">
              <div className="w-10 h-10 rounded-xl bg-forest-900 text-cream-100 flex items-center justify-center shrink-0">
                <Droplets className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-forest-950 text-sm">Ultra-Fine Micro Milling</h3>
                <p className="text-xs text-forest-800/80 leading-relaxed">
                  Carefully controlled grinding ensures smooth miscibility without chalky residue or grainy separation.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-2xl bg-cream-50 border border-cream-200/80">
              <div className="w-10 h-10 rounded-xl bg-forest-900 text-cream-100 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-forest-950 text-sm">Foil Oxygen-Barrier Packaging</h3>
                <p className="text-xs text-forest-800/80 leading-relaxed">
                  Every 100g pack is hermetically sealed to keep out moisture and light, guaranteeing freshness on opening.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Narrative */}
        <div className="bg-cream-100/70 border border-cream-200 rounded-3xl p-8 sm:p-14 space-y-6 shadow-subtle">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
            Our Development Vision
          </h2>
          <div className="space-y-4 text-forest-800/90 text-sm sm:text-base leading-relaxed font-light">
            <p>
              Fieldbitez was established with a singular objective: to make natural fruit and vegetable produce accessible, shelf-stable, and convenient through clean botanical powdering techniques.
            </p>
            <p>
              By dehydrating and milling select harvests, we preserve the organic color, aroma, and essential botanical profile of each crop without relying on artificial additives or synthetic bulking agents.
            </p>
            <p>
              Whether used in culinary preparations, smoothies, baking, or functional formulations, our products offer genuine plant integrity in every scoop.
            </p>
          </div>

          <div className="pt-6 border-t border-cream-200/90 flex flex-wrap items-center justify-between gap-4">
            <span className="text-sm text-forest-700 font-medium">
              Explore our current products
            </span>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-900 text-cream-100 text-sm font-semibold hover:bg-forest-800 transition-colors shadow-xs"
            >
              <span>View Product Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
