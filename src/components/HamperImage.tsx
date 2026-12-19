import { useState } from 'react';
import { Coffee } from 'lucide-react';

interface HamperImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function HamperImage({ src, alt, className = '' }: HamperImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1C3023] to-[#132218] text-[#A3B1A4] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Coffee className="w-8 h-8 text-[#C4D1B8]/70" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#C4D1B8]/80 line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
