// Validasi tautan video tutorial YouTube.
// Hanya domain YouTube yang diterima. Tautan disimpan dalam bentuk baku
// https://www.youtube.com/watch?v=ID agar mudah diputar di aplikasi.

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const SHORT_HOSTS = new Set(['youtu.be', 'www.youtu.be']);

/**
 * Contoh tautan yang diterima:
 *   https://www.youtube.com/watch?v=dQw4w9WgXcQ
 *   https://youtu.be/dQw4w9WgXcQ
 *   https://www.youtube.com/shorts/dQw4w9WgXcQ
 *   https://www.youtube.com/embed/dQw4w9WgXcQ
 *   youtube.com/watch?v=dQw4w9WgXcQ   (tanpa https://)
 * @returns {{ id: string, url: string } | null}
 */
function parseYoutubeUrl(input) {
  if (typeof input !== 'string') return null;
  let text = input.trim();
  if (!text) return null;
  if (!/^[a-z]+:\/\//i.test(text)) text = `https://${text}`;

  let url;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split('/').filter(Boolean);
  let id = null;

  if (SHORT_HOSTS.has(host)) {
    id = parts[0];
  } else if (YOUTUBE_HOSTS.has(host)) {
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) id = parts[1];
  } else {
    return null;
  }

  if (!id || !VIDEO_ID_RE.test(id)) return null;
  return { id, url: `https://www.youtube.com/watch?v=${id}` };
}

module.exports = { parseYoutubeUrl };
