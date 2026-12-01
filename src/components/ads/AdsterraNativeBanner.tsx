import React, { useEffect, useRef, useState } from 'react';
import { ADSTERRA_UNITS, ADS_CONFIG } from '../../config/adsConfig';

/**
 * Adsterra Native Banner Component (CURRENTLY DISABLED).
 *
 * Preserved intact for optional future use via `ADS_CONFIG.formats.nativeBanner`.
 * When `ADS_CONFIG.formats.nativeBanner` is `false` (default), this component
 * renders nothing and never injects or requests the external native ad script.
 */
interface AdsterraNativeBannerProps {
  /** Route key so the native script re-initializes cleanly on SPA route transitions without duplicating scripts */
  routeKey: string;
}

const NATIVE_SCRIPT_ATTR = 'data-adsterra-native-key';

export const AdsterraNativeBanner: React.FC<AdsterraNativeBannerProps> = React.memo(({ routeKey }) => {
  const unit = ADSTERRA_UNITS.nativeBanner;
  const isEnabled = ADS_CONFIG.enabled && ADS_CONFIG.formats.nativeBanner;

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canRender, setCanRender] = useState<boolean>(true);

  useEffect(() => {
    if (!isEnabled || typeof document === 'undefined') return;

    // Guard against duplicate native containers on the same page
    const existingContainers = document.querySelectorAll(`[id="${unit.containerId}"]`);
    if (existingContainers.length > 1) {
      setCanRender(false);
      return;
    }

    const wrapper = wrapperRef.current;
    const container = containerRef.current;
    if (!wrapper || !container) return;

    // Remove any stale native banner script from previous route views to prevent duplicate script loading
    document
      .querySelectorAll(`script[${NATIVE_SCRIPT_ATTR}="${unit.key}"]`)
      .forEach((el) => el.remove());

    // Clear any leftover ad nodes from a previous route view
    container.innerHTML = '';

    // Create the exact Adsterra Native Banner script tag
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute(NATIVE_SCRIPT_ATTR, unit.key);
    script.src = unit.scriptSrc;

    // Insert script right before the native container, matching the exact Adsterra code structure
    wrapper.insertBefore(script, container);

    return () => {
      script.remove();
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [isEnabled, routeKey, unit.containerId, unit.key, unit.scriptSrc]);

  if (!isEnabled || !canRender) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      className="w-full max-w-full min-w-0 overflow-hidden box-border"
    >
      <div
        ref={containerRef}
        id={unit.containerId}
        className="w-full max-w-full min-w-0 overflow-hidden"
      />
    </div>
  );
});

AdsterraNativeBanner.displayName = 'AdsterraNativeBanner';
