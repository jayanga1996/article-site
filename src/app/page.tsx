'use client';

import { ArticleCard } from '@/components';
import React from 'react';
import Link from 'next/link';
import { apiRequest, getYouTubeThumbnail, resolveMediaUrl } from '@/lib/api';

function HomePage() {
  type ArticleListItem = {
    id: number;
    title: string;
    summary: string;
    cover_image_url: string;
    cover_video_url: string;
    published_at: string | null;
    homepage_placement: 'AUTO' | 'FEATURED' | 'GRID' | 'HEADLINE';
    author: { username: string };
  };
  type Paginated<T> = { results: T[] } | T[];

  const [articles, setArticles] = React.useState<ArticleListItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    apiRequest<Paginated<ArticleListItem>>('/api/articles/')
      .then((data) => {
        const results = Array.isArray(data) ? data : data.results;
        if (mounted) setArticles(results || []);
      })
      .catch(() => mounted && setError('Failed to load articles'))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const featuredExplicit = articles.find((a) => a.homepage_placement === 'FEATURED') || null;
  const gridExplicit = articles.filter((a) => a.homepage_placement === 'GRID');
  const headlinesExplicit = articles.filter((a) => a.homepage_placement === 'HEADLINE');
  const autoPool = articles.filter((a) => a.homepage_placement === 'AUTO');

  const picked = new Set<number>();
  const featured = (() => {
    if (featuredExplicit) {
      picked.add(featuredExplicit.id);
      return featuredExplicit;
    }
    const a = autoPool[0] || null;
    if (a) picked.add(a.id);
    return a;
  })();

  const grid = (() => {
    const out: ArticleListItem[] = [];
    for (const a of gridExplicit) {
      if (out.length >= 4) break;
      if (picked.has(a.id)) continue;
      picked.add(a.id);
      out.push(a);
    }
    for (const a of autoPool) {
      if (out.length >= 4) break;
      if (picked.has(a.id)) continue;
      picked.add(a.id);
      out.push(a);
    }
    return out;
  })();

  const sidebar = (() => {
    const out: ArticleListItem[] = [];
    for (const a of headlinesExplicit) {
      if (out.length >= 7) break;
      if (picked.has(a.id)) continue;
      picked.add(a.id);
      out.push(a);
    }
    for (const a of autoPool) {
      if (out.length >= 7) break;
      if (picked.has(a.id)) continue;
      picked.add(a.id);
      out.push(a);
    }
    return out;
  })();

  const formatDate = (iso: string | null) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-slate-900">
      {/* Top promo bar (like reference) */}
      <div className="border-b border-slate-200/70 bg-gradient-to-r from-rose-700 via-rose-600 to-rose-400 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 text-xs md:text-sm">
          <div className="font-semibold">
            Enjoy the latest posts — publish as Admin to see them here instantly.
          </div>
          <Link
            href="/register"
            className="rounded-md bg-white/15 px-3 py-1 font-semibold backdrop-blur hover:bg-white/20"
          >
            Free trial
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10">
        {loading && <div className="py-12 text-center text-slate-500">Loading…</div>}
        {error && <div className="py-12 text-center text-red-600">{error}</div>}
        {!loading && !error && !featured && (
          <div className="py-12 text-center text-slate-500">No published articles yet.</div>
        )}

        {/* Section header */}
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <div className="text-5xl font-semibold tracking-tight text-slate-900" style={{ fontFamily: 'ui-serif, Georgia, serif' }}>
              Diary
            </div>
          </div>
          <Link href="/admin/articles" className="text-xs font-semibold tracking-widest text-rose-700 hover:underline">
            READ ALL →
          </Link>
        </div>

        {/* Newspaper grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr_1fr_1fr]">
          {/* Left: big featured */}
          {featured && (
            <div className="border-b border-slate-200 pb-8 lg:border-b-0 lg:pb-0">
              <Link href={`/article/${featured.id}`} className="group block">
                <div className="relative overflow-hidden rounded-sm bg-slate-100">
                  {(() => {
                    const ytThumb = featured.cover_video_url ? getYouTubeThumbnail(featured.cover_video_url) : '';
                    const src = featured.cover_image_url || ytThumb;
                    if (src) {
                      return (
                        <img
                    src={resolveMediaUrl(src)}
                          alt={featured.title}
                          className="pointer-events-none h-[260px] w-full object-cover md:h-[360px]"
                        />
                      );
                    }
                    return <div className="pointer-events-none h-[260px] w-full bg-gradient-to-br from-slate-200 to-slate-100 md:h-[360px]" />;
                  })()}
                </div>
                <div className="mt-4">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-rose-700">Diary</div>
                  <h2 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-slate-900 group-hover:underline" style={{ fontFamily: 'ui-serif, Georgia, serif' }}>
                    {featured.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{featured.summary}</p>
                  <div className="mt-4 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{featured.author?.username || 'Unknown'}</span>
                    <span className="px-2">•</span>
                    <span>{formatDate(featured.published_at)}</span>
                  </div>
                </div>
              </Link>
            </div>
          )}

          {/* Middle: small cards grid (2x2) */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1">
            {grid.map((a) => {
              const ytThumb = a.cover_video_url ? getYouTubeThumbnail(a.cover_video_url) : '';
              const src = a.cover_image_url || ytThumb;
              return (
                <Link key={a.id} href={`/article/${a.id}`} className="group grid gap-3">
                  <div className="overflow-hidden rounded-sm bg-slate-100">
                    {src ? (
                      <img src={resolveMediaUrl(src)} alt={a.title} className="pointer-events-none h-40 w-full object-cover" />
                    ) : (
                      <div className="pointer-events-none h-40 w-full bg-gradient-to-br from-slate-200 to-slate-100" />
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-rose-700">Diary</div>
                    <div className="mt-1 text-lg font-semibold leading-snug text-slate-900 group-hover:underline" style={{ fontFamily: 'ui-serif, Georgia, serif' }}>
                      {a.title}
                    </div>
                    <div className="mt-1 line-clamp-2 text-sm text-slate-600">{a.summary}</div>
                    <div className="mt-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">{a.author?.username || 'Unknown'}</span>
                      <span className="px-2">•</span>
                      <span>{formatDate(a.published_at)}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Right: dated headline list */}
          <div className="border-t border-slate-200 pt-6 lg:border-t-0 lg:pt-0">
            <div className="border-b border-slate-200 pb-4 text-sm font-semibold text-slate-700">
              Latest headlines
            </div>
            <div className="divide-y divide-slate-200">
              {sidebar.map((a) => (
                <Link key={a.id} href={`/article/${a.id}`} className="block py-5">
                  <div className="text-xs text-slate-500">{formatDate(a.published_at)}</div>
                  <div className="mt-2 text-sm font-semibold leading-snug text-slate-900 hover:underline" style={{ fontFamily: 'ui-serif, Georgia, serif' }}>
                    {a.title}
                  </div>
                </Link>
              ))}
              {sidebar.length === 0 && (
                <div className="py-6 text-sm text-slate-500">More articles will appear here once you publish them.</div>
              )}
            </div>
          </div>
        </div>

        {/* Fallback: if not enough articles, show cards */}
        {articles.length > 0 && (
          <div className="mt-14">
            <div className="mb-6 text-lg font-semibold text-slate-800" style={{ fontFamily: 'ui-serif, Georgia, serif' }}>
              More stories
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.slice(0, 6).map((article) => (
                <ArticleCard
                  key={article.id}
                  id={article.id}
                  title={article.title}
                  summary={article.summary}
                  author={article.author?.username || 'Unknown'}
                  publishedAt={article.published_at || ''}
                  coverImageUrl={article.cover_image_url}
                  coverVideoUrl={article.cover_video_url}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;