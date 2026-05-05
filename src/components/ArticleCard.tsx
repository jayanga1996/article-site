'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { getYouTubeThumbnail, resolveMediaUrl } from '@/lib/api';

interface ArticleCardProps {
  id: string | number;
  title: string;
  summary: string;
  author: string;
  publishedAt: string;
  coverImageUrl?: string;
  coverVideoUrl?: string;
}

export default function ArticleCard({
  id,
  title,
  summary,
  author,
  publishedAt,
  coverImageUrl,
  coverVideoUrl,
}: ArticleCardProps) {
  return (
    <motion.div
      className="group overflow-hidden rounded-xl backdrop-blur-sm"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.5, type: 'spring', stiffness: 80 }}
    >
      <Link href={`/article/${id}`} className="block h-full">
        <motion.div
          className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/86 backdrop-blur-md shadow-[0_18px_45px_rgba(148,163,184,0.16)] transition-shadow hover:shadow-[0_24px_60px_rgba(148,163,184,0.22)]"
          layoutId={`article-${id}`}
        >
          {/* Media Section */}
          {(coverImageUrl || coverVideoUrl) && (
            <motion.div
              className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-400 to-purple-400"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            >
              {(() => {
                const ytThumb = coverVideoUrl ? getYouTubeThumbnail(coverVideoUrl) : '';
                const src = (ytThumb || coverImageUrl) ? resolveMediaUrl(ytThumb || coverImageUrl || '') : '';
                if (src) {
                  return <img src={src} alt={title} className="pointer-events-none w-full h-full object-cover" />;
                }
                return (
                  <div className="w-full h-full flex items-center justify-center text-white/90 font-semibold">
                    Video
                  </div>
                );
              })()}
              <motion.div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100"
                transition={{ duration: 0.3 }}
              />
            </motion.div>
          )}

          {/* Content Section */}
          <div className="p-6 flex flex-col gap-3 flex-grow">
            {/* Category Badge */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <span className="inline-block rounded-full bg-gradient-to-r from-blue-100 to-violet-100 px-3 py-1 text-xs font-semibold text-blue-700">
                Featured
              </span>
            </motion.div>

            {/* Title */}
            <motion.h2
              className="line-clamp-2 text-2xl font-bold text-slate-900 transition-colors group-hover:text-blue-600"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              {title}
            </motion.h2>

            {/* Summary */}
            <motion.p
              className="flex-grow line-clamp-2 text-sm text-slate-600"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {summary}
            </motion.p>

            {/* Footer */}
            <motion.div
              className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold"
                  whileHover={{ scale: 1.1 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  {author[0]}
                </motion.div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">{author}</p>
                  <p className="text-xs text-slate-500">{publishedAt}</p>
                </div>
              </div>
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ x: 5 }}
                transition={{ type: 'spring', stiffness: 400 }}
                className="text-blue-600"
              >
                →
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
