import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ArtworkImage({ src, alt, className = '' }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-stone-200/80 text-stone-500 ${className}`}
      >
        <ImageOff className="h-8 w-8 mb-2 opacity-60" />
        <span className="text-xs font-medium tracking-wide uppercase">
          Artwork Preview Unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
