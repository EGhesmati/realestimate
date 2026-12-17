'use client';

import { useState } from 'react';

interface UserAvatarProps {
  name: string;
  surname: string;
  profilePictureUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-20 h-20 text-xl',
};

export default function UserAvatar({
  name,
  surname,
  profilePictureUrl,
  size = 'md',
  className = '',
}: UserAvatarProps) {
  const initials =
    `${name?.charAt(0)?.toUpperCase() || ''}${surname?.charAt(0)?.toUpperCase() || ''}` || 'U';

  const [imageError, setImageError] = useState(false);

  if (profilePictureUrl && !imageError) {
    return (
      <img
        src={profilePictureUrl}
        alt={`${name} ${surname}`}
        className={`${sizeClasses[size]} rounded-xl object-cover ${className}`}
        onError={() => setImageError(true)}
      />
    );
  }

  return (
    <div
      title={`${name} ${surname}`}
      className={`${sizeClasses[size]} rounded-xl bg-[#1B6B50] text-[#F5F3EE] border border-[#2C8A69]/60 font-display font-bold flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {initials}
    </div>
  );
}
