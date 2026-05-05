'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { apiRequest, apiJson, getYouTubeEmbedUrl } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import RichTextEditor from '@/components/RichTextEditor';

type MediaInput = {
  kind: 'IMAGE' | 'VIDEO';
  url: string;
  caption: string;
  sort_order: number;
};

type ArticleDetail = {
  id: number;
  title: string;
  summary: string;
  content_html: string;
  cover_video_url: string;
  cover_image_url: string;
  status: 'DRAFT' | 'PUBLISHED';
  homepage_placement: 'AUTO' | 'FEATURED' | 'GRID' | 'HEADLINE';
  media: Array<{ id: number; kind: 'IMAGE' | 'VIDEO'; url: string; caption: string; sort_order: number; file: string | null }>;
};

export default function AdminEditArticlePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { isLoading, isAdmin, accessToken } = useAuth();

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [title, setTitle] = React.useState('');
  const [summary, setSummary] = React.useState('');
  const [content, setContent] = React.useState('');
  const [coverVideoUrl, setCoverVideoUrl] = React.useState('');
  const [coverImage, setCoverImage] = React.useState<File | null>(null);
  const [media, setMedia] = React.useState<MediaInput[]>([]);
  const [homepagePlacement, setHomepagePlacement] = React.useState<'AUTO' | 'FEATURED' | 'GRID' | 'HEADLINE'>('AUTO');

  React.useEffect(() => {
    if (!accessToken || !id) return;
    setLoading(true);
    setError(null);
    apiRequest<ArticleDetail>(`/api/articles/${id}/`, { accessToken })
      .then((a) => {
        setTitle(a.title || '');
        setSummary(a.summary || '');
        setContent(a.content_html || '');
        setCoverVideoUrl(a.cover_video_url || '');
        setHomepagePlacement(a.homepage_placement || 'AUTO');
        setMedia(
          (a.media || []).map((m) => ({
            kind: m.kind,
            url: m.url || m.file || '',
            caption: m.caption || '',
            sort_order: m.sort_order || 0,
          }))
        );
      })
      .catch(() => setError('Failed to load article'))
      .finally(() => setLoading(false));
  }, [accessToken, id]);

  if (isLoading) return <div className="max-w-3xl mx-auto py-12 px-4 text-slate-500">Loading…</div>;
  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <h1 className="text-2xl font-bold mb-2">Admin only</h1>
        <p className="text-slate-600">You don&apos;t have access to this page.</p>
      </div>
    );
  }
  if (!accessToken) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <h1 className="text-2xl font-bold mb-2">Session expired</h1>
        <p className="text-slate-600">
          Please{' '}
          <Link className="text-blue-600 hover:underline" href="/login">
            login again
          </Link>{' '}
          to edit this article.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Edit Article</h1>
          <p className="text-slate-600">Update content and media.</p>
        </div>
        <Link className="text-blue-600 hover:underline" href="/admin/articles">
          ← Back
        </Link>
      </div>

      {loading && <div className="py-10 text-slate-500">Loading…</div>}
      {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}

      {!loading && (
        <form
          className="grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!accessToken || !id) return;
            setSaving(true);
            setError(null);
            try {
              // 1) JSON patch for text fields + media URLs
              await apiJson(
                `/api/articles/${id}/`,
                {
                  title,
                  summary,
                  content_html: content,
                  cover_video_url: getYouTubeEmbedUrl(coverVideoUrl),
                  homepage_placement: homepagePlacement,
                  media: media
                    .filter((m) => m.url.trim())
                    .map((m, idx) => ({
                      kind: m.kind,
                      url: m.kind === 'VIDEO' ? getYouTubeEmbedUrl(m.url.trim()) : m.url.trim(),
                      caption: m.caption,
                      sort_order: idx,
                    })),
                },
                { method: 'PATCH', accessToken }
              );

              // 2) cover image upload (optional, multipart)
              if (coverImage) {
                const fd = new FormData();
                fd.append('cover_image', coverImage);
                await apiRequest(`/api/articles/${id}/`, { method: 'PATCH', accessToken, body: fd });
              }

              router.push(`/article/${id}`);
            } catch {
              setError('Failed to save changes');
            } finally {
              setSaving(false);
            }
          }}
        >
          <input
            className="rounded-xl border border-slate-200 bg-white p-3"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="rounded-xl border border-slate-200 bg-white p-3 min-h-[90px]"
            placeholder="Summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
          <input
            className="rounded-xl border border-slate-200 bg-white p-3"
            placeholder="Cover video URL (optional)"
            value={coverVideoUrl}
            onChange={(e) => setCoverVideoUrl(e.target.value)}
          />
          <select
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
            value={homepagePlacement}
            onChange={(e) => setHomepagePlacement(e.target.value as typeof homepagePlacement)}
          >
            <option value="AUTO">Homepage placement: Auto</option>
            <option value="FEATURED">Homepage placement: Featured (left)</option>
            <option value="GRID">Homepage placement: Middle cards</option>
            <option value="HEADLINE">Homepage placement: Latest headlines</option>
          </select>
          <input type="file" accept="image/*" onChange={(e) => setCoverImage(e.target.files?.[0] || null)} />

          <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <div className="font-semibold text-slate-900">Media (URLs)</div>
                <div className="text-sm text-slate-600">Add image/video URLs related to this article.</div>
              </div>
              <button
                type="button"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() =>
                  setMedia((m) => [...m, { kind: 'IMAGE', url: '', caption: '', sort_order: m.length }])
                }
              >
                + Add
              </button>
            </div>

            <div className="grid gap-3">
              {media.map((m, idx) => (
                <div key={idx} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center gap-2">
                    <select
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                      value={m.kind}
                      onChange={(e) =>
                        setMedia((arr) =>
                          arr.map((x, i) => (i === idx ? { ...x, kind: e.target.value as MediaInput['kind'] } : x))
                        )
                      }
                    >
                      <option value="IMAGE">Image</option>
                      <option value="VIDEO">Video</option>
                    </select>
                    <button
                      type="button"
                      className="ml-auto rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                      onClick={() => setMedia((arr) => arr.filter((_, i) => i !== idx))}
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    className="rounded-xl border border-slate-200 bg-white p-3 text-sm"
                    placeholder="https://..."
                    value={m.url}
                    onChange={(e) =>
                      setMedia((arr) => arr.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)))
                    }
                  />
                  <input
                    className="rounded-xl border border-slate-200 bg-white p-3 text-sm"
                    placeholder="Caption (optional)"
                    value={m.caption}
                    onChange={(e) =>
                      setMedia((arr) => arr.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)))
                    }
                  />
                </div>
              ))}

              {media.length === 0 && <div className="text-sm text-slate-500">No media added yet.</div>}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
            <div className="font-semibold text-slate-900 mb-2">Content</div>
            <RichTextEditor value={content} onChange={setContent} />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              onClick={() => router.push(`/article/${id}`)}
            >
              Cancel
            </button>
            <button
              disabled={saving}
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

