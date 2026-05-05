'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type ArticleListItem = {
  id: number;
  title: string;
  status: 'DRAFT' | 'PUBLISHED';
  published_at: string | null;
  author: { username: string };
};

type Paginated<T> = { results: T[] } | T[];

export default function AdminArticlesPage() {
  const router = useRouter();
  const { isLoading, isAdmin, accessToken } = useAuth();

  const [items, setItems] = React.useState<ArticleListItem[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<number | null>(null);

  const load = React.useCallback(async () => {
    if (!accessToken) return;
    setError(null);
    const data = await apiRequest<Paginated<ArticleListItem>>('/api/articles/', { accessToken });
    setItems(Array.isArray(data) ? data : data.results);
  }, [accessToken]);

  React.useEffect(() => {
    if (!accessToken) return;
    load().catch(() => setError('Failed to load articles'));
  }, [accessToken, load]);

  if (isLoading) return <div className="max-w-6xl mx-auto py-12 px-4 text-slate-500">Loading…</div>;
  if (!isAdmin) {
    return (
      <div className="max-w-6xl mx-auto py-12 px-4">
        <h1 className="text-2xl font-bold mb-2">Admin only</h1>
        <p className="text-slate-600">You don&apos;t have access to this page.</p>
      </div>
    );
  }
  if (!accessToken) {
    return (
      <div className="max-w-6xl mx-auto py-12 px-4">
        <h1 className="text-2xl font-bold mb-2">Session expired</h1>
        <p className="text-slate-600">
          Please{' '}
          <Link className="text-blue-600 hover:underline" href="/login">
            login again
          </Link>{' '}
          to manage articles.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin Articles</h1>
          <p className="text-slate-600">Create, publish, edit, or delete articles.</p>
        </div>
        <Link className="rounded-xl bg-blue-600 px-4 py-2 text-white font-semibold" href="/article/new">
          New Article
        </Link>
      </div>

      {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/80">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
              <th className="px-5 py-4 font-semibold">Title</th>
              <th className="px-5 py-4 font-semibold">Author</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Published</th>
              <th className="px-5 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id} className="border-b border-slate-100 last:border-0">
                <td className="px-5 py-4">
                  <Link className="font-semibold text-slate-900 hover:underline" href={`/article/${a.id}`}>
                    {a.title}
                  </Link>
                </td>
                <td className="px-5 py-4 text-slate-600">{a.author?.username || '—'}</td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      a.status === 'PUBLISHED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-slate-600">{a.published_at || '—'}</td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      onClick={() => router.push(`/admin/articles/${a.id}/edit`)}
                    >
                      Edit
                    </button>
                    <button
                      disabled={busyId === a.id}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      onClick={async () => {
                        if (!accessToken) return;
                        setBusyId(a.id);
                        try {
                          const endpoint = a.status === 'PUBLISHED' ? 'unpublish' : 'publish';
                          await apiRequest(`/api/articles/${a.id}/${endpoint}/`, { method: 'POST', accessToken });
                          await load();
                        } finally {
                          setBusyId(null);
                        }
                      }}
                    >
                      {a.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      disabled={busyId === a.id}
                      className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                      onClick={async () => {
                        if (!accessToken) return;
                        if (!confirm('Delete this article?')) return;
                        setBusyId(a.id);
                        try {
                          await apiRequest(`/api/articles/${a.id}/`, { method: 'DELETE', accessToken });
                          await load();
                        } finally {
                          setBusyId(null);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                  No articles yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

