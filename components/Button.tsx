import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'gold';
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', className, ...props }) => {
  const baseStyle = "px-6 py-2 rounded-sm font-serif font-bold transition-all duration-300 uppercase tracking-widest text-sm shadow-md active:transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-stone-800 text-stone-100 border border-stone-600 hover:bg-stone-700 hover:border-amber-500",
    secondary: "bg-transparent text-stone-300 border border-stone-700 hover:text-amber-400 hover:border-amber-400",
    danger: "bg-red-900/50 text-red-100 border border-red-800 hover:bg-red-900",
    gold: "bg-gradient-to-r from-amber-600 to-amber-500 text-stone-900 border-amber-400 hover:from-amber-500 hover:to-amber-400 shadow-amber-900/20"
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${className}`} 
      {...props} 
    />
  );
};