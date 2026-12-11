import { NextRequest, NextResponse } from 'next/server';

/**
 * Local placeholder artwork.
 *
 * The sandbox/dev environment cannot reach external image hosts
 * (placehold.co, storage.googleapis.com, ...), so every placeholder image
 * URL in the app points here instead. The route returns an inline SVG sized
 * from the requested path (e.g. /api/ph/600x600.png).
 */

const PALETTES = [
  { bg: '#FAF8ED', accent: '#FFD700', ink: '#6B7280' },
  { bg: '#F5F3FF', accent: '#9370DB', ink: '#6B7280' },
  { bg: '#FFFDF5', accent: '#F59E0B', ink: '#6B7280' },
  { bg: '#F0F9FF', accent: '#38BDF8', ink: '#6B7280' },
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const key = path.join('/');
  const dims = key.match(/(\d+)\s*[x×]\s*(\d+)/i);
  const width = dims ? Math.min(Math.max(parseInt(dims[1], 10), 16), 4096) : 600;
  const height = dims ? Math.min(Math.max(parseInt(dims[2], 10), 16), 4096) : 600;

  const palette = PALETTES[hashString(key) % PALETTES.length];
  const label = `${width} × ${height}`;
  const fontSize = Math.max(12, Math.round(Math.min(width, height) / 12));
  // Simple phone glyph, scaled to the canvas.
  const phoneW = Math.round(width * 0.28);
  const phoneH = Math.round(height * 0.46);
  const phoneX = Math.round((width - phoneW) / 2);
  const phoneY = Math.round((height - phoneH) / 2 - fontSize * 0.4);
  const radius = Math.max(4, Math.round(phoneW * 0.14));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">
  <rect width="${width}" height="${height}" fill="${palette.bg}"/>
  <rect x="${phoneX}" y="${phoneY}" width="${phoneW}" height="${phoneH}" rx="${radius}" fill="none" stroke="${palette.accent}" stroke-width="${Math.max(2, Math.round(phoneW * 0.045))}"/>
  <rect x="${phoneX + phoneW * 0.32}" y="${phoneY + phoneH * 0.09}" width="${phoneW * 0.36}" height="${Math.max(2, phoneH * 0.03)}" rx="2" fill="${palette.accent}"/>
  <circle cx="${width / 2}" cy="${phoneY + phoneH * 0.86}" r="${Math.max(2, phoneW * 0.06)}" fill="${palette.accent}"/>
  <text x="${width / 2}" y="${Math.min(height - fontSize * 0.5, phoneY + phoneH + fontSize * 1.4)}" font-family="Poppins, PT Sans, sans-serif" font-size="${fontSize}" fill="${palette.ink}" text-anchor="middle">${label}</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
