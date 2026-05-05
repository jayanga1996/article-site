"use client";
import RichTextEditor from '@/components/RichTextEditor';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import React from 'react';
import { useAuth } from '@/lib/auth';
import { apiRequest, isApiError, getYouTubeEmbedUrl } from '@/lib/api';

type HomepagePlacement = 'AUTO' | 'FEATURED' | 'GRID' | 'HEADLINE';

export default function NewArticlePage() {
  const router = useRouter();
  const { isLoading, isAdmin, accessToken } = useAuth();

  const [title, setTitle] = React.useState('');
  const [summary, setSummary] = React.useState('');
  const [content, setContent] = React.useState('');
  const [coverImage, setCoverImage] = React.useState<File | null>(null);
  const [coverVideoUrl, setCoverVideoUrl] = React.useState('');
  const [homepagePlacement, setHomepagePlacement] = React.useState<HomepagePlacement>('AUTO');
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [coverImageName, setCoverImageName] = React.useState<string>('');

  if (isLoading) {
    return <div className="max-w-3xl mx-auto py-12 px-4 text-slate-500">Loading…</div>;
  }

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-6">
          <h1 className="text-2xl font-bold mb-2 text-slate-900">Admin only</h1>
          <p className="text-slate-600">
            You don&apos;t have permission to create articles.{' '}
            <Link className="text-blue-600 hover:underline" href="/login">
              Login
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-6">
          <h1 className="text-2xl font-bold mb-2 text-slate-900">Session expired</h1>
          <p className="text-slate-600">
            Please{' '}
            <Link className="text-blue-600 hover:underline" href="/login">
              login again
            </Link>{' '}
            to create an article.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Create New Article</h1>
          <p className="mt-1 text-slate-600">Write, choose where it appears on the home page, then publish.</p>
        </div>
        <Link className="text-blue-600 hover:underline font-semibold" href="/admin/articles">
          ← Back
        </Link>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      <form
        className="grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (submitting) return;
          setSubmitting(true);
          setError(null);
          try {
            const fd = new FormData();
            fd.append('title', title);
            fd.append('summary', summary);
            fd.append('content_html', content);
            fd.append('cover_video_url', getYouTubeEmbedUrl(coverVideoUrl));
            fd.append('homepage_placement', homepagePlacement);
            if (coverImage) fd.append('cover_image', coverImage);

            const created = await apiRequest<{ id: number }>('/api/articles/', {
              method: 'POST',
              accessToken,
              body: fd,
            });

            await apiRequest(`/api/articles/${created.id}/publish/`, { method: 'POST', accessToken });
            router.push(`/article/${created.id}`);
          } catch (err: unknown) {
            if (isApiError(err) && err.data && typeof err.data === 'object' && 'detail' in err.data) {
              const detail = (err.data as Record<string, unknown>).detail;
              setError(typeof detail === 'string' ? detail : 'Failed to create article');
              return;
            }
            setError('Failed to create article');
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-5">
          <div className="font-semibold text-slate-900 mb-4">Basics</div>

          <div className="grid gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-semibold text-slate-900">Title</label>
              <input
                type="text"
                placeholder="Write a clear headline"
                className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-semibold text-slate-900">Summary</label>
              <textarea
                placeholder="A short description shown on the home page"
                className="min-h-[104px] rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
              <div className="text-xs text-slate-500">Tip: 1–2 lines looks best on cards.</div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-900">Homepage placement</label>
                <select
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  value={homepagePlacement}
                  onChange={(e) => setHomepagePlacement(e.target.value as HomepagePlacement)}
                >
                  <option value="AUTO">Auto (fill remaining slots)</option>
                  <option value="FEATURED">Featured (left)</option>
                  <option value="GRID">Middle cards</option>
                  <option value="HEADLINE">Latest headlines</option>
                </select>
                <div className="text-xs text-slate-500">Controls which column your post appears in.</div>
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-900">Cover video URL (optional)</label>
                <input
                  type="url"
                  placeholder="YouTube or Vimeo link"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  value={coverVideoUrl}
                  onChange={(e) => setCoverVideoUrl(e.target.value)}
                />
                <div className="text-xs text-slate-500">We’ll embed it on the article page automatically.</div>
              </div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-semibold text-slate-900">Cover image (optional)</label>
              <div className="flex flex-col gap-2 rounded-xl border border-dashed border-slate-300 bg-white p-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setCoverImage(f);
                    setCoverImageName(f?.name || '');
                  }}
                />
                {coverImageName ? (
                  <div className="text-xs text-slate-600">
                    Selected: <span className="font-semibold text-slate-800">{coverImageName}</span>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500">Recommended: 1600×900 (or similar 16:9).</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/80 p-5">
          <div className="font-semibold text-slate-900 mb-2">Content</div>
          <div className="text-sm text-slate-600 mb-4">Write the full article content. This is shown on the details page.</div>
          <RichTextEditor value={content} onChange={setContent} />
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Link
            href="/admin/articles"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            disabled={submitting}
            type="submit"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </form>
    </div>
  );
}
