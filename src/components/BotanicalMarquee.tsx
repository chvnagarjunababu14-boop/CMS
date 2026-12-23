import React from 'react';
import { Sparkles, Sprout, ShieldCheck, SunMedium, Wind, CheckCircle2 } from 'lucide-react';

interface MarqueeItem {
  icon: React.ElementType;
  text: string;
  badge?: string;
}

const items: MarqueeItem[] = [
  { icon: Sparkles, text: '100% Single-Origin Harvests', badge: 'Pure' },
  { icon: ShieldCheck, text: 'Zero Maltodextrin, Carriers or Anti-Caking Silica', badge: 'Uncut' },
  { icon: Wind, text: 'Gentle Low-Temperature Air Dehydration', badge: 'Preserved' },
  { icon: SunMedium, text: 'Uniform 100 g Oxygen-Barrier Foil Packs', badge: 'Freshness' },
  { icon: Sprout, text: 'Ultra-Fine Micron Milling for Instant Miscibility', badge: 'Soluble' },
  { icon: CheckCircle2, text: 'Natural Vivid Pigments for Bakers, Chefs & Baristas', badge: 'Culinary' },
];

export const BotanicalMarquee: React.FC = () => {
  return (
    <div
      className="relative w-full overflow-hidden border-y border-forest-900/60 bg-forest-950 text-cream-100 h-14 sm:h-16 select-none"
      aria-label="Fieldbitez Quality Highlights Marquee"
    >
      {/* Top and Bottom soft vertical gradient edge fades */}
      <div className="absolute inset-x-0 top-0 h-4 sm:h-5 bg-gradient-to-b from-forest-950 via-forest-950/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-4 sm:h-5 bg-gradient-to-t from-forest-950 via-forest-950/80 to-transparent z-10 pointer-events-none" />

      {/* Vertical Infinite Marquee Track */}
      <div className="flex flex-col animate-marquee-vertical hover:[animation-play-state:paused] w-full">
        {[...items, ...items].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="h-14 sm:h-16 flex items-center justify-center gap-3 px-4 text-xs sm:text-sm font-medium whitespace-nowrap text-cream-200/90 hover:text-white transition-colors"
            >
              <span className="hidden sm:inline-block text-forest-700/70 text-xs font-mono">
                [0{(idx % items.length) + 1}]
              </span>
              <span className="w-6 h-6 rounded-full bg-forest-900/90 border border-forest-700/80 flex items-center justify-center text-botanical-gold shrink-0 shadow-2xs">
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-semibold text-white">{item.text}</span>
              {item.badge && (
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-forest-900 text-botanical-gold border border-forest-700/80 shadow-2xs">
                  {item.badge}
                </span>
              )}
              <span className="hidden md:inline-block text-forest-700 mx-2 text-base">&bull;</span>
              <span className="hidden md:inline-block text-[11px] font-mono text-cream-300/60">
                Single-ingredient botanical harvest
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
