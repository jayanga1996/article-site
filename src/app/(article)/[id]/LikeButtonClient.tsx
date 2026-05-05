"use client";
import LikeButton from '@/components/LikeButton';
import { useCallback } from 'react';

export default function LikeButtonClient({ initialCount, liked }: { initialCount: number; liked: boolean }) {
  // You can add your own like handler logic here (e.g., API call)
  const handleLike = useCallback(() => {
    // Placeholder for like logic
  }, []);
  return <LikeButton initialCount={initialCount} liked={liked} onLike={handleLike} />;
}