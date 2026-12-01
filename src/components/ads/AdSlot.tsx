import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ADS_CONFIG,
  AdPlacementId,
  isAdPlacementEnabled
} from '../../config/adsConfig';
import { AdsterraBanner } from './AdsterraBanner';
import { AdsterraNativeBanner } from './AdsterraNativeBanner';

export type AdSlotVariant = 'responsive-banner' | 'rectangle' | 'native';

interface AdSlotProps {
  placement: AdPlacementId;
  variant: AdSlotVariant;
  className?: string;
}

/**
 * High-level reusable AdSlot component for RajToolBox.
 *
 * - Respects centralized ADS_CONFIG switches and route exclusions.
 * - `responsive-banner`: mounts ONLY 728x90 on desktop (>= 768px) or ONLY 320x50 on mobile (< 768px)
 *   so unnecessary ad scripts are never fetched for hidden breakpoints.
 * - `rectangle`: mounts 300x250 safely inside content areas with responsive width clamping.
 * - `native`: mounts the clearly labeled Adsterra Native Banner container.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ placement, variant, className = '' }) => {
  const { currentPath } = useApp();
  const routeKey = currentPath.replace(/\/+$/, '') || '/';

  const [isDesktop, setIsDesktop] = useState<boolean | null>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return null;
    }
    return window.matchMedia(`(min-width: ${ADS_CONFIG.desktopBannerBreakpointPx}px)`).matches;
  });

  useEffect(() => {
    if (variant !== 'responsive-banner') return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const mediaQuery = window.matchMedia(`(min-width: ${ADS_CONFIG.desktopBannerBreakpointPx}px)`);
    const handleChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
    };

    setIsDesktop(mediaQuery.matches);

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    // Legacy Safari fallback
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, [variant]);

  if (!isAdPlacementEnabled(placement, routeKey)) {
    return null;
  }

  // Check format-level switches before rendering the wrapper
  if (variant === 'rectangle' && !ADS_CONFIG.formats.banner300x250) {
    return null;
  }
  if (variant === 'native' && !ADS_CONFIG.formats.nativeBanner) {
    return null;
  }
  if (variant === 'responsive-banner') {
    if (isDesktop === null) return null;
    const activeFormat = isDesktop ? 'banner728x90' : 'banner320x50';
    if (!ADS_CONFIG.formats[activeFormat]) {
      return null;
    }
  }

  if (variant === 'native') {
    return (
      <aside
        aria-label="Advertisement"
        data-ad-placement={placement}
        className={`w-full max-w-full min-w-0 box-border my-8 rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA]/80 dark:bg-[#141418] p-4 sm:p-5 overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E4E4E7]/80 dark:border-[#27272A]">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
            Advertisement
          </span>
          <span className="text-[10px] text-[#A1A1AA] dark:text-[#71717A]">
            Sponsored
          </span>
        </div>
        <AdsterraNativeBanner routeKey={routeKey} />
      </aside>
    );
  }

  if (variant === 'rectangle') {
    return (
      <aside
        aria-label="Advertisement"
        data-ad-placement={placement}
        className={`w-full max-w-full min-w-0 box-border my-8 flex flex-col items-center justify-center rounded-2xl border border-[#E4E4E7]/90 dark:border-[#27272A] bg-[#FAFAFA]/70 dark:bg-[#141418] px-3 py-4 sm:p-5 overflow-hidden ${className}`}
      >
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-2.5 select-none">
          Advertisement
        </span>
        <AdsterraBanner format="banner300x250" routeKey={routeKey} />
      </aside>
    );
  }

  // variant === 'responsive-banner': 728x90 on desktop (>=768px), 320x50 on mobile (<768px)
  const activeBannerFormat = isDesktop ? 'banner728x90' : 'banner320x50';

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`w-full max-w-full min-w-0 box-border my-6 sm:my-8 flex flex-col items-center justify-center rounded-2xl border border-[#E4E4E7]/80 dark:border-[#27272A] bg-[#FAFAFA]/60 dark:bg-[#141418]/80 px-2.5 py-3 sm:px-4 sm:py-3.5 overflow-hidden ${className}`}
    >
      <span className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-2 select-none">
        Advertisement
      </span>
      <AdsterraBanner format={activeBannerFormat} routeKey={routeKey} />
    </aside>
  );
};
