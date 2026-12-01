import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ADSTERRA_UNITS, ADS_CONFIG, AdBannerFormat } from '../../config/adsConfig';

interface AdsterraBannerProps {
  format: AdBannerFormat;
  /** Route key so the iframe mounts cleanly per page view without reloading on local tool state updates */
  routeKey: string;
}

/**
 * Builds an isolated HTML document containing the exact Adsterra banner snippet.
 * Running each banner in its own iframe prevents global `window.atOptions` collisions
 * when multiple banner formats exist on the same page and supports synchronous script execution in React SPAs.
 */
function buildBannerSrcDoc(format: AdBannerFormat): string {
  const unit = ADSTERRA_UNITS[format];
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        width: ${unit.width}px;
        height: ${unit.height}px;
        overflow: hidden;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${unit.key}',
        'format' : '${unit.format}',
        'height' : ${unit.height},
        'width' : ${unit.width},
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${unit.scriptSrc}"></script>
  </body>
</html>`;
}

export const AdsterraBanner: React.FC<AdsterraBannerProps> = React.memo(({ format, routeKey }) => {
  const unit = ADSTERRA_UNITS[format];
  const isFormatEnabled = ADS_CONFIG.enabled && ADS_CONFIG.formats[format];

  const outerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState<number>(1);

  const srcDoc = useMemo(() => buildBannerSrcDoc(format), [format]);

  // Measure available container width so narrow mobile screens (e.g. 320px) never overflow horizontally
  useEffect(() => {
    if (!isFormatEnabled) return;
    const node = outerRef.current;
    if (!node) return;

    const updateScale = () => {
      const availableWidth = node.clientWidth;
      if (availableWidth > 0 && availableWidth < unit.width) {
        setScale(Math.max(0.5, availableWidth / unit.width));
      } else {
        setScale(1);
      }
    };

    updateScale();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateScale);
      observer.observe(node);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [isFormatEnabled, unit.width]);

  if (!isFormatEnabled) {
    return null;
  }

  const scaledWidth = Math.floor(unit.width * scale);
  const scaledHeight = Math.ceil(unit.height * scale);

  return (
    <div
      ref={outerRef}
      className="w-full max-w-full min-w-0 flex justify-center items-center overflow-hidden box-border"
    >
      <div
        className="relative overflow-hidden shrink-0 max-w-full"
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`
        }}
      >
        <iframe
          key={`${format}-${routeKey}`}
          title={`Advertisement ${unit.width}x${unit.height}`}
          srcDoc={srcDoc}
          width={unit.width}
          height={unit.height}
          scrolling="no"
          frameBorder={0}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
          className="block border-0 bg-transparent"
          style={{
            width: `${unit.width}px`,
            height: `${unit.height}px`,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left'
          }}
        />
      </div>
    </div>
  );
});

AdsterraBanner.displayName = 'AdsterraBanner';
