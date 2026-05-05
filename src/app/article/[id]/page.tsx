"use client";
import { motion } from 'framer-motion';
import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { apiJson, apiRequest, getVideoEmbedUrl, getYouTubeEmbedUrl, resolveMediaUrl } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function ArticlePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, accessToken, isAdmin } = useAuth();
  const id = params?.id;

  type ArticleMedia = {
    id: number;
    kind: 'IMAGE' | 'VIDEO';
    file: string | null;
    url: string;
    caption: string;
  };

  type ArticleDetail = {
    id: number;
    title: string;
    summary: string;
    content_html: string;
    cover_image_url: string;
    cover_video_url: string;
    published_at: string | null;
    author: { username: string };
    media: ArticleMedia[];
    like_count: number;
    comment_count: number;
    review_avg: number | null;
  };

  type CommentItem = {
    id: number;
    content: string;
    created_at: string;
    user: { username: string };
  };

  type ReviewItem = {
    id: number;
    rating: number;
    content: string;
    created_at: string;
    user: { username: string };
  };

  type Paginated<T> = { results: T[] } | T[];

  const [article, setArticle] = React.useState<ArticleDetail | null>(null);
  const [likeCount, setLikeCount] = React.useState(0);
  const [liked, setLiked] = React.useState(false);
  const [comments, setComments] = React.useState<CommentItem[]>([]);
  const [commentText, setCommentText] = React.useState('');
  const [reviews, setReviews] = React.useState<ReviewItem[]>([]);
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewText, setReviewText] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [coverImageFailed, setCoverImageFailed] = React.useState(false);

  const reloadInteractions = React.useCallback(async () => {
    if (!id) return;
    const asList = <T,>(data: Paginated<T>): T[] => (Array.isArray(data) ? data : data.results || []);
    const [commentsData, reviewsData] = await Promise.all([
      apiRequest<Paginated<CommentItem>>(`/api/comments/?article=${id}`),
      apiRequest<Paginated<ReviewItem>>(`/api/reviews/?article=${id}`),
    ]);
    setComments(asList(commentsData));
    setReviews(asList(reviewsData));
  }, [id]);

  React.useEffect(() => {
    let mounted = true;
    if (!id) return;
    setLoading(true);
    setError(null);
    setCoverImageFailed(false);
    apiRequest<ArticleDetail>(`/api/articles/${id}/`)
      .then((data) => {
        if (!mounted) return;
        setArticle(data);
        setLikeCount(data.like_count || 0);
        setLiked(false);
      })
      .catch(() => mounted && setError('Failed to load article'))
      .finally(() => mounted && setLoading(false));

    reloadInteractions().catch(() => {});
    return () => {
      mounted = false;
    };
  }, [id, reloadInteractions]);

  const toggleLike = async () => {
    if (!accessToken) {
      router.push('/login');
      return;
    }
    const res = await apiJson<{ liked: boolean; like_count: number }>(
      '/api/likes/toggle/',
      { article_id: Number(id) },
      { accessToken }
    );
    setLiked(res.liked);
    setLikeCount(res.like_count);
  };

  const postComment = async () => {
    if (!accessToken) {
      router.push('/login');
      return;
    }
    const content = commentText.trim();
    if (!content) return;
    await apiJson('/api/comments/', { article: Number(id), content }, { accessToken });
    setCommentText('');
    await reloadInteractions();
  };

  const postReview = async () => {
    if (!accessToken) {
      router.push('/login');
      return;
    }
    await apiJson(
      '/api/reviews/',
      { article: Number(id), rating: reviewRating, content: reviewText.trim() },
      { accessToken }
    );
    setReviewText('');
    await reloadInteractions();
  };

  const deleteArticle = async () => {
    if (!accessToken || !isAdmin) return;
    await apiRequest(`/api/articles/${id}/`, { method: 'DELETE', accessToken });
    router.push('/');
  };

  const publishArticle = async () => {
    if (!accessToken || !isAdmin) return;
    await apiRequest(`/api/articles/${id}/publish/`, { method: 'POST', accessToken });
    const updated = await apiRequest<ArticleDetail>(`/api/articles/${id}/`, { accessToken });
    setArticle(updated);
  };

  const renderMedia = (m: ArticleMedia) => {
    if (m.kind === 'IMAGE') {
      const src = resolveMediaUrl((m.file || m.url || '').trim());
      if (!src) return null;
      return (
        <img
          key={m.id}
          src={src}
          alt={m.caption || `image-${m.id}`}
          className="w-full rounded-xl border border-slate-200 object-cover"
        />
      );
    }
    const url = (m.url || '').trim();
    if (url.match(/\.(mp4|webm|ogg)$/i)) {
      return (
        <video key={m.id} controls className="w-full rounded-xl border border-slate-200">
          <source src={url} />
        </video>
      );
    }
    const iframeUrl = getYouTubeEmbedUrl(url);
    return (
      <div key={m.id} className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <iframe
          src={getVideoEmbedUrl(iframeUrl)}
          className="h-full w-full border-0"
          title={m.caption || `video-${m.id}`}
          allowFullScreen
        />
      </div>
    );
  };

  return (
    <motion.div className="max-w-2xl mx-auto py-12 px-4" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
      {loading && <div className="py-10 text-center text-slate-500">Loading…</div>}
      {error && <div className="py-10 text-center text-red-600">{error}</div>}

      {article && (
        <>
          {article.cover_image_url && !coverImageFailed && (
            <motion.img
              src={resolveMediaUrl(article.cover_image_url)}
              alt={article.title}
              className="w-full h-64 object-cover rounded mb-4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              onError={() => setCoverImageFailed(true)}
            />
          )}

          {article.cover_video_url && (
            <div className="mb-6">
              <div className="mb-2 text-sm font-semibold text-slate-900">Video</div>
              <div className="aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <iframe
                  src={getVideoEmbedUrl(getYouTubeEmbedUrl(article.cover_video_url))}
                  className="h-full w-full border-0"
                  title="cover-video"
                  allowFullScreen
                />
              </div>
              {article.cover_image_url && !coverImageFailed && (
                <div className="mt-2 text-xs text-slate-500">
                  Tip: You can keep a cover image and still show the video here.
                </div>
              )}
            </div>
          )}

          <motion.h1 className="text-3xl font-bold mb-2">{article.title}</motion.h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-500 mb-4">
            <span>By {article.author?.username || 'Unknown'}</span>
            <span>•</span>
            <span>{article.published_at || ''}</span>
            <span className="ml-auto text-xs text-slate-500">
              {likeCount} likes • {comments.length} comments • {reviews.length} reviews
            </span>
          </div>

          {article.media?.length > 0 && <div className="mb-6 grid grid-cols-1 gap-3">{article.media.map(renderMedia)}</div>}

          <div className="prose max-w-none mb-6" dangerouslySetInnerHTML={{ __html: article.content_html }} />

          <div className="flex items-center gap-3 mb-10">
            <button
              onClick={toggleLike}
              className={`px-4 py-2 rounded-xl border ${liked ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-700'}`}
            >
              {liked ? 'Liked' : 'Like'} ({likeCount})
            </button>
            {!user && (
              <Link href="/login" className="text-sm text-blue-600 hover:underline">
                Login to like/comment/review
              </Link>
            )}

            {isAdmin && (
              <div className="ml-auto flex gap-2">
                <Link
                  href={`/admin/articles/${article.id}/edit`}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                >
                  Edit
                </Link>
                <button onClick={publishArticle} className="px-4 py-2 rounded-xl bg-blue-600 text-white">
                  Publish
                </button>
                <button onClick={deleteArticle} className="px-4 py-2 rounded-xl bg-rose-600 text-white">
                  Delete
                </button>
              </div>
            )}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* Comments */}
            <section className="rounded-2xl border border-slate-200 bg-white/80 p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Comments</h2>
                  <div className="text-sm text-slate-600">{comments.length} total</div>
                </div>
                {!user && (
                  <Link href="/login" className="text-sm font-semibold text-blue-600 hover:underline">
                    Login
                  </Link>
                )}
              </div>

              <div className="max-h-[340px] overflow-auto pr-1">
                <div className="flex flex-col gap-3">
                  {comments.map((c) => (
                    <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm font-semibold text-slate-900">{c.user?.username || 'User'}</div>
                        <div className="text-xs text-slate-500">{new Date(c.created_at).toLocaleString()}</div>
                      </div>
                      <div className="mt-2 text-sm text-slate-700 whitespace-pre-wrap">{c.content}</div>
                    </div>
                  ))}
                  {comments.length === 0 && <div className="text-sm text-slate-500">No comments yet.</div>}
                </div>
              </div>

              <div className="mt-4 grid gap-2">
                <textarea
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  placeholder={accessToken ? 'Add a comment…' : 'Login to comment'}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  disabled={!accessToken}
                />
                <button
                  onClick={postComment}
                  className="inline-flex w-fit items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  disabled={!accessToken || !commentText.trim()}
                  type="button"
                >
                  Post comment
                </button>
              </div>
            </section>

            {/* Reviews */}
            <section className="rounded-2xl border border-slate-200 bg-white/80 p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Reviews</h2>
                  <div className="text-sm text-slate-600">{reviews.length} total</div>
                </div>
              </div>

              <div className="max-h-[340px] overflow-auto pr-1">
                <div className="flex flex-col gap-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm font-semibold text-slate-900">{r.user?.username || 'User'}</div>
                        <div className="inline-flex items-center gap-2">
                          <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                            {r.rating}/5
                          </span>
                          <span className="text-xs text-slate-500">{new Date(r.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                      {r.content && <div className="mt-2 text-sm text-slate-700 whitespace-pre-wrap">{r.content}</div>}
                    </div>
                  ))}
                  {reviews.length === 0 && <div className="text-sm text-slate-500">No reviews yet.</div>}
                </div>
              </div>

              <div className="mt-4 grid gap-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-semibold text-slate-900">Rating</label>
                  <select
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    disabled={!accessToken}
                  >
                    {[5, 4, 3, 2, 1].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  placeholder={accessToken ? 'Write a review (optional)…' : 'Login to review'}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  disabled={!accessToken}
                />
                <button
                  onClick={postReview}
                  className="inline-flex w-fit items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  disabled={!accessToken}
                  type="button"
                >
                  Submit review
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </motion.div>
  );
}

