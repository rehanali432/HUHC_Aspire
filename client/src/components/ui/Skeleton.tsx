import React from 'react';

export const Skeleton: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  ...props
}) => (
  <div
    className={`animate-pulse rounded-md bg-stone-200/70 ${className}`}
    {...props}
  />
);
