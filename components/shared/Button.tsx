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
  const baseStyles =
    'touch-button inline-flex items-center justify-center gap-2 rounded-2xl font-semibold tracking-[-0.01em] transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100';

  const variantStyles = {
    primary:
      'text-white bg-gradient-to-br from-[#0b5cad] via-[#0a7ea4] to-[#109e8a] shadow-lg shadow-[#0a7ea4]/25 hover:shadow-xl hover:shadow-[#0a7ea4]/30 hover:brightness-[1.04] active:brightness-95 active:shadow-md',
    secondary:
      'text-white bg-[#0e9f82] shadow-md shadow-[#0e9f82]/25 hover:bg-[#0c8d73] hover:shadow-lg active:bg-[#0a7d66] active:shadow-sm',
    outline:
      'bg-white/80 border border-[#cfe0ee] text-[#0b5cad] shadow-sm hover:bg-white hover:border-[#0a7ea4] hover:shadow-md active:bg-[#eef6fc] active:border-[#0a7ea4]',
    danger:
      'text-white bg-[#e5484d] shadow-md shadow-[#e5484d]/25 hover:bg-[#d13b40] hover:shadow-lg active:bg-[#c33b40] active:shadow-sm',
  };

  const sizeStyles = {
    small: 'px-5 py-2.5 text-base min-h-[52px]',
    medium: 'px-7 py-3.5 text-lg min-h-[60px]',
    large: 'px-9 py-5 text-xl min-h-[68px]',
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
