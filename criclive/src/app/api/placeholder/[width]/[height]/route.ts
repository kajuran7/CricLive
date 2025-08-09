import type { NextRequest } from "next/server";

type Params = {
  params: {
    width: string;
    height: string;
  };
};

export async function GET(_req: NextRequest, { params }: Params) {
  const parsedWidth = Number.parseInt(params.width, 10);
  const parsedHeight = Number.parseInt(params.height, 10);

  const width = Number.isFinite(parsedWidth)
    ? Math.min(Math.max(parsedWidth, 1), 4000)
    : 300;
  const height = Number.isFinite(parsedHeight)
    ? Math.min(Math.max(parsedHeight, 1), 4000)
    : 200;

  const fontSize = Math.max(Math.floor(Math.min(width, height) / 6), 12);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#e5e7eb"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6b7280" font-family="Arial, sans-serif" font-size="${fontSize}">${width}x${height}</text>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" fill="none" stroke="#d1d5db"/>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}


