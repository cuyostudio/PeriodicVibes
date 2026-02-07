import React from 'react';

// Simulates a Google Mobile Ads Banner
export const BannerAd: React.FC = () => {
  return (
    <div className="w-full bg-gray-200 border-t border-gray-300 h-[60px] flex flex-col items-center justify-center relative shrink-0">
       <span className="text-[10px] text-gray-500 absolute top-0.5 right-1 border border-gray-400 px-1 rounded">Ad</span>
       <div className="flex items-center gap-2">
         <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold text-xs">G</div>
         <div className="flex flex-col items-start">
           <span className="text-gray-800 text-xs font-bold leading-tight">Test Ad: Periodic Vibes</span>
           <span className="text-gray-600 text-[10px]">Unlock Premium for an ad-free experience.</span>
         </div>
         <button className="ml-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] px-3 py-1.5 rounded font-semibold transition-colors">Install</button>
       </div>
    </div>
  );
};