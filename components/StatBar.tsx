import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatBarProps {
  label: string;
  value: number;
  icon: LucideIcon;
  color?: string;
}

export const StatBar: React.FC<StatBarProps> = ({ label, value, icon: Icon, color = "bg-amber-500" }) => {
  // Clamp value
  const safeValue = Math.min(Math.max(value, 0), 100);
  
  return (
    <div className="flex flex-col gap-1 w-full max-w-[150px] group relative">
      <div className="flex items-center justify-between text-xs text-stone-400 uppercase tracking-wider mb-1">
        <span className="flex items-center gap-1"><Icon size={12} /> {label}</span>
        <span>{Math.round(safeValue)}%</span>
      </div>
      <div className="h-2 w-full bg-stone-800 rounded-full overflow-hidden border border-stone-700 shadow-inner">
        <div 
          className={`h-full ${color} transition-all duration-1000 ease-out`} 
          style={{ width: `${safeValue}%` }}
        >
          <div className="w-full h-full bg-white/10 animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};