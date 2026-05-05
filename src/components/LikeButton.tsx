
"use client";
import { useState } from 'react';

interface LikeButtonProps {
  initialCount: number;
  liked: boolean;
  onLike: () => void;
}

export default function LikeButton({ initialCount, liked, onLike }: LikeButtonProps) {
  const [count, setCount] = useState(initialCount);
  const [isLiked, setIsLiked] = useState(liked);

  const handleClick = () => {
    setIsLiked(!isLiked);
    setCount(isLiked ? count - 1 : count + 1);
    onLike();
  };

  return (
    <button
      className={`flex items-center gap-1 px-2 py-1 rounded text-sm border border-zinc-200 dark:border-zinc-700 ${isLiked ? 'bg-blue-100 text-blue-600 dark:bg-blue-900' : 'bg-white dark:bg-zinc-900'}`}
      onClick={handleClick}
    >
      <span>{isLiked ? '👍' : '👍🏻'}</span>
      <span>{count}</span>
    </button>
  );
}
