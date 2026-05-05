interface ProfileAvatarProps {
  name: string;
  imageUrl?: string;
  size?: number;
}

export default function ProfileAvatar({ name, imageUrl, size = 40 }: ProfileAvatarProps) {
  return imageUrl ? (
    <img
      src={imageUrl}
      alt={name}
      width={size}
      height={size}
      className="rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
    />
  ) : (
    <div
      className="rounded-full bg-zinc-300 dark:bg-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-200 font-bold"
      style={{ width: size, height: size }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
