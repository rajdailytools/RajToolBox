/**
 * Centralized Adsterra Advertisement Configuration for RajToolBox.
 *
 * Toggle `enabled` to `false` to disable all ads site-wide without touching any page.
 * Toggle individual `formats` or `placements` to control where ads appear.
 */

export type AdBannerFormat = 'banner300x250' | 'banner320x50' | 'banner728x90';

export type AdPlacementId =
  | 'toolAfterWorkspace'
  | 'toolMidContent'
  | 'toolNativeContent'
  | 'homeBetweenSections'
  | 'homeNativeContent'
  | 'categoryAfterGrid'
  | 'categoryNativeContent';

export interface AdsterraBannerUnitConfig {
  key: string;
  format: 'iframe';
  width: number;
  height: number;
  params: Record<string, never>;
  scriptSrc: string;
}

export interface AdsterraNativeUnitConfig {
  key: string;
  containerId: string;
  scriptSrc: string;
}

/**
 * Exact Adsterra unit definitions.
 * Do not alter keys, dimensions, container IDs, or script endpoints.
 */
export const ADSTERRA_UNITS: {
  banner300x250: AdsterraBannerUnitConfig;
  banner320x50: AdsterraBannerUnitConfig;
  banner728x90: AdsterraBannerUnitConfig;
  nativeBanner: AdsterraNativeUnitConfig;
} = {
  banner300x250: {
    key: '76006afcc42e5a434320e5da318ca865',
    format: 'iframe',
    height: 250,
    width: 300,
    params: {},
    scriptSrc: 'https://bauval.org/22/76006afcc42e5a434320e5da318ca865'
  },
  banner320x50: {
    key: '7efa178e7ac92c7aa8c554d99add06c2',
    format: 'iframe',
    height: 50,
    width: 320,
    params: {},
    scriptSrc: 'https://bauval.org/22/7efa178e7ac92c7aa8c554d99add06c2'
  },
  banner728x90: {
    key: '068c94b17ef80e1ac131e0216743e5f2',
    format: 'iframe',
    height: 90,
    width: 728,
    params: {},
    scriptSrc: 'https://bauval.org/22/068c94b17ef80e1ac131e0216743e5f2'
  },
  nativeBanner: {
    key: '78337490e70d87948eb11dabc6b38c67',
    containerId: 'container-78337490e70d87948eb11dabc6b38c67',
    scriptSrc: 'https://bauval.org/21/78337490e70d87948eb11dabc6b38c67'
  }
};

export const ADS_CONFIG = {
  /** Master site-wide switch */
  enabled: true,

  /** Minimum viewport width (px) to serve the 728x90 desktop leaderboard instead of 320x50 */
  desktopBannerBreakpointPx: 768,

  /** Per-format toggles (Native Banner disabled to keep content strictly professional/educational) */
  formats: {
    banner300x250: true,
    banner320x50: true,
    banner728x90: true,
    /** Disabled for now; original unit definition preserved above in ADSTERRA_UNITS.nativeBanner */
    nativeBanner: false
  },

  /** Per-placement toggles across the site (low-density, non-intrusive layout) */
  placements: {
    /** Responsive 728x90 (desktop) / 320x50 (mobile) cleanly below the main tool workspace card */
    toolAfterWorkspace: true,
    /** 300x250 medium rectangle spaced far down within the educational content section */
    toolMidContent: true,
    /** Native banner placement on tool pages (DISABLED) */
    toolNativeContent: false,
    /** Single subtle responsive 728x90 (desktop) / 320x50 (mobile) lower on the homepage */
    homeBetweenSections: true,
    /** Native banner placement on homepage (DISABLED) */
    homeNativeContent: false,
    /** Single responsive 728x90 (desktop) / 320x50 (mobile) below tools grid on category/catalog pages */
    categoryAfterGrid: true,
    /** Native banner placement on category/exam landing pages (DISABLED) */
    categoryNativeContent: false
  } as Record<AdPlacementId, boolean>,

  /** Routes where advertisements are strictly disabled (legal, policy, contact, about) */
  disabledRoutes: [
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
    '/disclaimer',
    '/copyright',
    '/advertising-policy'
  ]
};

/**
 * Checks whether a given ad placement is enabled for the active route.
 */
export function isAdPlacementEnabled(placement: AdPlacementId, currentPath: string): boolean {
  if (!ADS_CONFIG.enabled) return false;
  if (!ADS_CONFIG.placements[placement]) return false;

  const normalizedPath = currentPath.replace(/\/+$/, '') || '/';
  const isDisabledRoute = ADS_CONFIG.disabledRoutes.some(
    (route) => normalizedPath === route || normalizedPath.startsWith(`${route}/`)
  );
  if (isDisabledRoute) return false;

  return true;
}
