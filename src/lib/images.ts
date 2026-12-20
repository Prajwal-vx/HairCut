/**
 * Shared image loading defaults.
 *
 * A tiny inline SVG is used as the blur placeholder so every photo paints a
 * brand-coloured surface immediately instead of a blank hole while the real
 * image is fetched. Keeping this in one module avoids duplicating a long data
 * URL across a dozen pages and guarantees every image uses the same treatment.
 */
export const blurPlaceholder = {
  placeholder: "blur" as const,
  blurDataURL:
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPSc4JyBoZWlnaHQ9JzgnPjxyZWN0IHdpZHRoPSc4JyBoZWlnaHQ9JzgnIGZpbGw9JyNmMGU5ZGUnLz48L3N2Zz4=",
};

/** Common responsive-width hints so the browser never downloads desktop-sized images on phones. */
export const imageSizes = {
  full: "100vw",
  half: "(max-width: 640px) 100vw, 50vw",
  card: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw",
  portrait: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  lightbox: "(max-width: 640px) 100vw, 90vw",
} as const;
