import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export default function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'large',
  fullWidth = false,
  disabled = false,
  type = 'button',
  className = '',
}: ButtonProps) {
  const baseStyles = 'touch-button rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

  const variantStyles = {
    primary: 'bg-[#0066cc] text-white hover:bg-[#0052a3] active:bg-[#004080]',
    secondary: 'bg-[#00a676] text-white hover:bg-[#008c63] active:bg-[#007550]',
    outline: 'bg-white border-2 border-[#0066cc] text-[#0066cc] hover:bg-blue-50 active:bg-blue-100',
    danger: 'bg-[#dc2626] text-white hover:bg-[#b91c1c] active:bg-[#991b1b]',
  };

  const sizeStyles = {
    small: 'px-4 py-2 text-base min-h-[48px]',
    medium: 'px-6 py-3 text-lg min-h-[56px]',
    large: 'px-8 py-4 text-xl min-h-[64px]',
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${className}`}
    >
      {children}
    </button>
  );
}
