import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  aspectClass?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'HERNESS Equipment',
  aspectClass = '',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#ECECE8] border border-[#141517]/10 text-[#141517]/60 select-none overflow-hidden ${aspectClass}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="mb-2 text-[#141517]/35"
        >
          <rect x="6" y="10" width="28" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 16L10 30M28 16L30 30" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="21" r="4" stroke="#D94E28" strokeWidth="1.5" />
        </svg>
        <span className="text-xs font-medium tracking-wide text-[#141517]/55">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
