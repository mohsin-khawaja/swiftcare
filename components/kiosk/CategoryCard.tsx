import React from 'react';

interface CategoryCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
  color: 'blue' | 'green' | 'purple';
}

export default function CategoryCard({
  title,
  description,
  icon,
  onClick,
  color,
}: CategoryCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 hover:border-blue-400 hover:shadow-blue-200',
    green: 'bg-green-50 border-green-200 hover:border-green-400 hover:shadow-green-200',
    purple: 'bg-purple-50 border-purple-200 hover:border-purple-400 hover:shadow-purple-200',
  };

  const iconColorClasses = {
    blue: 'bg-[#0066cc]',
    green: 'bg-[#00a676]',
    purple: 'bg-[#7c3aed]',
  };

  return (
    <button
      onClick={onClick}
      className={`
        ${colorClasses[color]}
        border-2 rounded-2xl p-8
        hover:shadow-xl transition-all duration-200
        active:scale-[0.98]
        w-full text-left
        touch-button
      `}
    >
      <div className="flex flex-col items-center text-center">
        {/* Icon */}
        <div
          className={`
          ${iconColorClasses[color]}
          w-20 h-20 rounded-full
          flex items-center justify-center
          mb-4
          shadow-lg
        `}
        >
          {icon}
        </div>

        {/* Title */}
        <h3 className="text-2xl font-bold text-gray-800 mb-2">{title}</h3>

        {/* Description */}
        <p className="text-lg text-gray-600">{description}</p>
      </div>
    </button>
  );
}
