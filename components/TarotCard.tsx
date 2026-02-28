
import { motion } from 'framer-motion';
import React from 'react';
import { CardOrientation, TarotCardData } from '../types';

interface TarotCardProps {
  cardData: TarotCardData;
  orientation: CardOrientation;
  isRevealed: boolean;
  onReveal?: () => void;
  className?: string;
  isClickable?: boolean;
}

const TarotCard: React.FC<TarotCardProps> = ({ 
  cardData, 
  orientation, 
  isRevealed, 
  onReveal, 
  className = "",
  isClickable = false
}) => {
  const isReversed = orientation === CardOrientation.REVERSED;

  return (
    <div className={`relative perspective-1000 ${className}`} style={{ width: '120px', height: '210px' }}>
      <motion.div
        className="w-full h-full cursor-pointer preserve-3d"
        initial={false}
        animate={{ rotateY: isRevealed ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100, damping: 20 }}
        onClick={() => isClickable && !isRevealed && onReveal?.()}
      >
        {/* Card Back */}
        <div className="absolute inset-0 w-full h-full backface-hidden rounded-xl border-2 border-[#d4af37] overflow-hidden bg-[#1a0b3a] flex items-center justify-center p-2 shadow-2xl">
          <div className="w-full h-full rounded-lg border border-[#d4af37]/40 relative flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 100 100" className="opacity-40">
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#d4af37" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#d4af37" strokeWidth="1"/>
              <circle cx="50" cy="50" r="30" fill="none" stroke="#d4af37" strokeWidth="0.5" strokeDasharray="2,2"/>
              <path d="M 50 10 L 90 50 L 50 90 L 10 50 Z" fill="none" stroke="#d4af37" strokeWidth="1"/>
            </svg>
            <div className="absolute font-cinzel text-[#d4af37] text-[10px] font-bold tracking-widest text-center">
              STAR<br/>WHISPER
            </div>
          </div>
        </div>

        {/* Card Front */}
        <div 
          className="absolute inset-0 w-full h-full backface-hidden rounded-xl border-2 border-[#d4af37] overflow-hidden bg-white shadow-2xl"
          style={{ transform: 'rotateY(180deg)' }}
        >
          {/* Only rotate the image container if reversed */}
          <div className={`w-full h-full relative flex flex-col`}>
             <div className={`flex-grow overflow-hidden ${isReversed ? 'rotate-180' : ''}`}>
               <img 
                 src={cardData.image} 
                 alt={cardData.name} 
                 className="w-full h-full object-cover"
                 loading="lazy"
               />
             </div>
             
             {/* The name and orientation labels stay upright */}
             <div className="absolute bottom-0 inset-x-0 bg-black/70 py-1 text-center backdrop-blur-sm">
                <span className="text-[10px] text-white font-medium tracking-tight">{cardData.name}</span>
             </div>
             
             {isRevealed && (
               <div className="absolute top-2 left-2 bg-[#d4af37] text-[#0d0221] px-1.5 py-0.5 rounded text-[9px] font-bold border border-[#0d0221]/20 shadow-lg">
                 {orientation}
               </div>
             )}
          </div>
        </div>
      </motion.div>
      
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
    </div>
  );
};

export default TarotCard;
