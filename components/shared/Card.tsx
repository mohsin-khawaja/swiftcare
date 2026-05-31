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
  const baseStyles = 'bg-white rounded-xl shadow-md border border-gray-200';
  const hoverStyles = hover
    ? 'cursor-pointer hover:shadow-lg hover:border-[#0066cc] transition-all duration-200 active:scale-[0.98]'
    : '';

  const paddingStyles = {
    small: 'p-4',
    medium: 'p-6',
    large: 'p-8',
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
