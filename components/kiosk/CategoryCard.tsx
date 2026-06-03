import React from 'react';

interface CategoryCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
  color: 'blue' | 'green' | 'purple';
  selectLabel: string;
}

export default function CategoryCard({
  title,
  description,
  icon,
  onClick,
  color,
  selectLabel,
}: CategoryCardProps) {
  const tintClasses = {
    blue: 'from-[#eaf3fc] to-white',
    green: 'from-[#e7f7f1] to-white',
    purple: 'from-[#f0ecfe] to-white',
  };

  const iconGradient = {
    blue: 'from-[#0b5cad] to-[#0a7ea4]',
    green: 'from-[#0e9f82] to-[#0a7ea4]',
    purple: 'from-[#7c5cff] to-[#5b6bf5]',
  };

  const arrowColor = {
    blue: 'text-[#0b5cad]',
    green: 'text-[#0e9f82]',
    purple: 'text-[#7c5cff]',
  };

  return (
    <button
      onClick={onClick}
      className={`group surface-card hover-lift touch-button flex h-full w-full flex-col items-center bg-gradient-to-b ${tintClasses[color]} p-8 text-center`}
    >
      <div
        className={`mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${iconGradient[color]} shadow-lg shadow-black/5`}
      >
        {icon}
      </div>
      <h3 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">{title}</h3>
      <p className="text-base leading-relaxed text-[#5b6b80]">{description}</p>
      <span
        className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold ${arrowColor[color]} transition-transform duration-200 group-hover:translate-x-0.5`}
      >
        {selectLabel}
        <span aria-hidden="true">→</span>
      </span>
    </button>
  );
}
