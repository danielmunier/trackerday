import React from 'react';

interface MenuItemProps {
  title: string;
  onBack: () => void;
}

const SectionHeader: React.FC<MenuItemProps> = ({ title, onBack }) => {
  return (
    <div className="flex items-center gap-3 mb-4 pb-3 border-b border-white/10">
      <button
        onClick={onBack}
        className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        title="Back to menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 className="text-lg font-bold text-white">{title}</h1>
    </div>
  );
};

export default SectionHeader;
