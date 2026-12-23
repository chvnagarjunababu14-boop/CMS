import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Mail, MapPin, Lock, Phone, MessageSquare, Clock } from 'lucide-react';
import { productsRepository } from '../lib/productsRepository';
import { Product } from '../types/product';
import { products as fallbackProducts } from '../data/products';
import { useSiteSettings } from '../context/SettingsContext';

export const Footer: React.FC = () => {
  const [harvests, setHarvests] = useState<Product[]>(fallbackProducts);
  const { settings } = useSiteSettings();

  useEffect(() => {
    (async () => {
      const { data } = await productsRepository.getPublishedProducts();
      if (data && data.length > 0) {
        setHarvests(data);
      }
    })();
  }, []);

  return (
    <footer className="relative bg-gradient-to-b from-forest-950 via-[#140b05] to-[#0a0502] text-cream-100 border-t border-forest-900/60 overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-14">
          {/* Brand info */}
          <div className="space-y-5 md:col-span-1">
            <Link to="/" className="flex items-center gap-3.5 group">
              {settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={settings.brand_name}
                  className="h-10 w-auto object-contain rounded-lg"
                />
              ) : (
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-forest-800 to-forest-900 text-forest-200 flex items-center justify-center border border-forest-700/60 group-hover:scale-105 transition-transform duration-300">
                  <Sprout className="w-5 h-5 text-forest-200 group-hover:text-botanical-gold transition-colors" />
                </div>
              )}
              <span className="font-serif text-2xl font-bold tracking-tight text-cream-100 group-hover:text-cream-200 transition-colors">
                {settings.brand_name}
              </span>
            </Link>
            <p className="text-sm text-cream-200/70 leading-relaxed font-light">
              {settings.footer_description ||
                settings.brand_description ||
                'Pure, single-ingredient fruit and vegetable powders. Carefully dried and milled to retain genuine color, aroma, and botanical integrity.'}
            </p>
            {settings.standard_pack_size && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-900/90 text-xs font-mono text-forest-300 border border-forest-800/80 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-botanical-gold" />
                <span>Standard Pack: {settings.standard_pack_size}</span>
              </div>
            )}
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-semibold text-cream-300/90 mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-botanical-gold" />
              <span>Navigation</span>
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="text-cream-200/70 hover:text-white hover:translate-x-1 inline-block transition-all">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-cream-200/70 hover:text-white hover:translate-x-1 inline-block transition-all">
                  Product Catalogue
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-cream-200/70 hover:text-white hover:translate-x-1 inline-block transition-all">
                  About {settings.brand_name}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-cream-200/70 hover:text-white hover:translate-x-1 inline-block transition-all">
                  Contact &amp; Enquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Product list */}
          <div>
            <h3 className="text-sm font-semibold text-cream-300/90 mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-botanical-gold" />
              <span>Current Harvests</span>
            </h3>
            <ul className="space-y-3 text-sm">
              {harvests.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/products/${p.slug}`}
                    className="text-cream-200/70 hover:text-white group flex items-center justify-between transition-colors"
                  >
                    <span className="group-hover:translate-x-0.5 transition-transform">{p.name}</span>
                    <span className="text-[11px] text-forest-400 font-mono px-2 py-0.5 rounded bg-forest-900/60 border border-forest-800/40">
                      {p.packSize}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact note */}
          <div>
            <h3 className="text-sm font-semibold text-cream-300/90 mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>Get in Touch</span>
            </h3>
            <p className="text-sm text-cream-200/70 mb-5 font-light leading-relaxed">
              For wholesale, sample requests, or general product enquiries, please visit our contact page.
            </p>
            <div className="space-y-3 text-xs text-cream-300">
              {settings.contact_email && (
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-forest-900/80 flex items-center justify-center text-forest-400 shrink-0">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <a href={`mailto:${settings.contact_email}`} className="hover:text-cream-100 transition-colors">
                    {settings.contact_email}
                  </a>
                </div>
              )}
              {settings.contact_phone && (
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-forest-900/80 flex items-center justify-center text-forest-400 shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <a href={`tel:${settings.contact_phone}`} className="hover:text-cream-100 transition-colors">
                    {settings.contact_phone}
                  </a>
                </div>
              )}
              {settings.contact_whatsapp && (
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-emerald-950 flex items-center justify-center text-emerald-400 shrink-0">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                  <a
                    href={`https://wa.me/${settings.contact_whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cream-100 text-emerald-300 transition-colors"
                  >
                    WhatsApp: {settings.contact_whatsapp}
                  </a>
                </div>
              )}
              {settings.contact_address && (
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-forest-900/80 flex items-center justify-center text-forest-400 shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <span>{settings.contact_address}</span>
                </div>
              )}
              {settings.business_hours && (
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-forest-900/80 flex items-center justify-center text-forest-400 shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <span>{settings.business_hours}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-forest-900/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-300/60">
          <p>&copy; {new Date().getFullYear()} {settings.brand_name}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span className="text-center sm:text-right">
              Powered by InsForge Backend &bull; Standard {settings.standard_pack_size} Packs
            </span>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/60 border border-forest-800 text-forest-400 hover:text-cream-100 transition-colors"
              title="CMS Administration"
            >
              <Lock className="w-3 h-3" />
              <span>Admin CMS</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
