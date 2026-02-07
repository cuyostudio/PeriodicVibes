import React, { memo } from 'react';
import { ElementData } from '../types';
import { CATEGORY_STYLES } from '../constants';
import { motion } from 'framer-motion';
import { getElementName, getCategoryName, LanguageCode } from '../translations';

interface ElementCardProps {
  element: ElementData;
  onClick: (element: ElementData) => void;
  isDimmed?: boolean;
  language: LanguageCode;
}

export const ElementCard: React.FC<ElementCardProps> = memo(({ element, onClick, isDimmed, language }) => {
  const style = CATEGORY_STYLES[element.categoryIndex] || CATEGORY_STYLES[9];
  
  const handleTap = () => {
    // Mobile Haptic Feedback Simulation
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10); // Light impact
    }
    onClick(element);
  };

  const displayName = getElementName(element.atomicNumber, element.name, language);
  const categoryName = getCategoryName(element.categoryIndex, language);
  
  // Construct accessible label
  const ariaLabel = `${displayName}, Symbol ${element.symbol}, Atomic Number ${element.atomicNumber}, Category ${categoryName}`;

  return (
    <motion.button
      onClick={handleTap}
      whileTap={{ scale: 0.95 }}
      whileHover={!isDimmed ? { 
        scale: 1.15, 
        zIndex: 50, 
        boxShadow: "0 0 25px rgba(255, 255, 255, 0.3)" 
      } : {}}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      initial={false}
      disabled={isDimmed}
      aria-label={ariaLabel}
      aria-haspopup="dialog"
      title={ariaLabel}
      className={`
        relative flex flex-col justify-between p-1 sm:p-2 rounded-2xl
        ${style.bg} ${style.text}
        shadow-md transition-shadow
        ${isDimmed ? 'opacity-20 grayscale cursor-not-allowed' : 'opacity-100 cursor-pointer'}
        overflow-hidden
        focus:outline-none focus:ring-2 focus:ring-white/80 focus:ring-offset-2 focus:ring-offset-black
      `}
      style={{
        gridColumn: element.column,
        gridRow: element.row,
        aspectRatio: '3.5/4'
      }}
    >
      {/* Atomic Number */}
      <span className="text-[0.6rem] sm:text-xs font-bold self-start opacity-90" aria-hidden="true">
        {element.atomicNumber}
      </span>

      {/* Symbol */}
      <span className="text-sm sm:text-lg md:text-xl font-extrabold self-center mt-[-0.2rem]" aria-hidden="true">
        {element.symbol}
      </span>

      {/* Name */}
      <span className="text-[0.45rem] sm:text-[0.6rem] font-medium truncate w-full text-center leading-tight" aria-hidden="true">
        {displayName}
      </span>

      {/* Mass */}
      <span className="hidden sm:block text-[0.55rem] font-medium opacity-80 self-center" aria-hidden="true">
        {element.atomicMass.toFixed(2)}
      </span>
      
      {/* Subtle overlay for depth */}
      <div className="absolute inset-0 bg-white/5 pointer-events-none" />
    </motion.button>
  );
});

ElementCard.displayName = 'ElementCard';