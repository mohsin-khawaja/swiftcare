import React from 'react';

interface CardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  hover?: boolean;
  padding?: 'small' | 'medium' | 'large';
}

export default function Card({
  children,
  onClick,
  className = '',
  hover = false,
  padding = 'large',
}: CardProps) {
  const baseStyles = 'surface-card';
  const hoverStyles = hover
    ? 'cursor-pointer hover-lift hover:border-[#bcd6ec]'
    : '';

  const paddingStyles = {
    small: 'p-5',
    medium: 'p-7',
    large: 'p-9 sm:p-10',
  };

  const Component = onClick ? 'button' : 'div';
  const interactiveProps = onClick
    ? { onClick, type: 'button' as const, className: 'w-full text-left' }
    : {};

  return (
    <Component
      {...interactiveProps}
      className={`${baseStyles} ${hoverStyles} ${paddingStyles[padding]} ${className}`}
    >
      {children}
    </Component>
  );
}
