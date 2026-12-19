import { Leaf, MapPin, Phone } from 'lucide-react';
import type { StoreSettings } from '../types';
import type { ActiveRoute } from './Header';

interface FooterProps {
  settings?: StoreSettings;
  onNavigate: (route: ActiveRoute) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const storeName = settings?.storeName || "Rabbi's Garden";
  const tagline = settings?.tagline || 'Handcrafted Cha, Coffee & Sweet Gift Hampers';
  const location = settings?.location || 'Khulna, Bangladesh';
  const contactPhone = settings?.contactPhone || '+880 1700-000000';

  return (
    <footer className="mt-20 border-t border-white/[0.10] bg-[#101C14]/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#F2F5EE]">
            <Leaf className="w-4 h-4 text-[#C4D1B8]" />
            <span className="font-display text-lg font-semibold">{storeName}</span>
          </div>
          <p className="text-sm text-[#A3B1A4]">{tagline}</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 text-sm text-[#A3B1A4]">
          <span className="inline-flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#C4D1B8] shrink-0" />
            <span>{location}</span>
          </span>
          <span className="inline-flex items-center gap-2 tabular-nums">
            <Phone className="w-4 h-4 text-[#C4D1B8] shrink-0" />
            <span>{contactPhone}</span>
          </span>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="text-left text-[#A3B1A4] hover:text-[#F2F5EE] transition-colors cursor-pointer"
          >
            Admin Portal
          </button>
        </div>
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A3B1A4]/80">
          <span>&copy; {new Date().getFullYear()} {storeName}. All rights reserved.</span>
          <span>Cash on Delivery available across Bangladesh</span>
        </div>
      </div>
    </footer>
  );
}
