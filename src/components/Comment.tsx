interface CommentProps {
  author: string;
  content: string;
  createdAt: string;
}

export default function Comment({ author, content, createdAt }: CommentProps) {
  return (
    <div className="border-b border-zinc-100 dark:border-zinc-800 py-3">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-semibold text-zinc-800 dark:text-zinc-200">{author}</span>
        <span className="text-xs text-zinc-400">{createdAt}</span>
      </div>
      <p className="text-zinc-700 dark:text-zinc-300 text-sm">{content}</p>
    </div>
  );
}
