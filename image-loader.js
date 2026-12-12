/**
 * Custom next/image loader.
 *
 * - Placeholder images (/api/ph/...) are served directly: they are local
 *   SVG artwork, so there is no reason to route them through the optimizer.
 * - Everything else keeps the default /_next/image behavior.
 */
module.exports = function imageLoader({ src, width, quality }) {
  if (typeof src === 'string' && src.startsWith('/api/ph')) {
    // Vary by width so next/image can build a proper srcset; the route
    // ignores the query string.
    return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
  }
  const q = quality || 75;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${q}`;
};
