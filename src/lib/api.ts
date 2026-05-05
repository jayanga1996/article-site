export type ApiError = {
  status: number;
  data: unknown;
};

const DEFAULT_BASE_URL = 'http://localhost:8000';

export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_BASE_URL;
}

function toUrl(path: string) {
  const base = getApiBaseUrl().replace(/\/$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit & { accessToken?: string } = {}
): Promise<T> {
  const headers = new Headers(init.headers || {});
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');

  if (init.accessToken) {
    headers.set('Authorization', `Bearer ${init.accessToken}`);
  }

  const res = await fetch(toUrl(path), {
    ...init,
    headers,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data: unknown = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const err: ApiError = { status: res.status, data };
    throw err;
  }

  return data as T;
}

export async function apiJson<T>(
  path: string,
  body: unknown,
  init: RequestInit & { accessToken?: string } = {}
): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set('Content-Type', 'application/json');
  return apiRequest<T>(path, { ...init, method: init.method || 'POST', headers, body: JSON.stringify(body) });
}

export function isApiError(err: unknown): err is ApiError {
  if (!err || typeof err !== 'object') return false;
  return 'status' in err && 'data' in err;
}

export function getYouTubeThumbnail(url: string): string {
  // Supports:
  // - https://www.youtube.com/embed/<id>
  // - https://www.youtube.com/watch?v=<id>
  // - https://youtu.be/<id>
  const u = url.trim();
  if (!u) return '';

  const embedMatch = u.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/);
  const watchMatch = u.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  const shortMatch = u.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  const id = embedMatch?.[1] || watchMatch?.[1] || shortMatch?.[1] || '';
  if (!id) return '';
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

export function getYouTubeEmbedUrl(url: string): string {
  const u = url.trim();
  if (!u) return '';

  // Already an embed.
  const embedMatch = u.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/);
  if (embedMatch?.[1]) return `https://www.youtube.com/embed/${embedMatch[1]}`;

  // Watch URL.
  const watchMatch = u.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  if (watchMatch?.[1]) return `https://www.youtube.com/embed/${watchMatch[1]}`;

  // youtu.be short URL.
  const shortMatch = u.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  if (shortMatch?.[1]) return `https://www.youtube.com/embed/${shortMatch[1]}`;

  // Shorts URL.
  const shortsMatch = u.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
  if (shortsMatch?.[1]) return `https://www.youtube.com/embed/${shortsMatch[1]}`;

  return u;
}

export function getVideoEmbedUrl(url: string): string {
  const u = (url || '').trim();
  if (!u) return '';

  // YouTube (watch/embed/shorts/youtu.be)
  const yt = getYouTubeEmbedUrl(u);
  if (yt !== u || /youtube\.com\/embed\//.test(yt)) return yt;

  // Vimeo: https://vimeo.com/<id> or https://player.vimeo.com/video/<id>
  const playerMatch = u.match(/player\.vimeo\.com\/video\/(\d+)/);
  if (playerMatch?.[1]) return `https://player.vimeo.com/video/${playerMatch[1]}`;

  const vimeoMatch = u.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch?.[1]) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;

  return u;
}

export function resolveMediaUrl(url: string): string {
  const u = (url || '').trim();
  if (!u) return '';
  if (u.startsWith('http://') || u.startsWith('https://')) return u;
  if (u.startsWith('/')) return `${getApiBaseUrl().replace(/\/$/, '')}${u}`;
  return u;
}

