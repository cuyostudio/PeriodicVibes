import React from 'react';
import { motion } from 'framer-motion';
import { LanguageCode, UI_LABELS } from '../translations';

interface ProfileViewProps {
  isPremium: boolean;
  onUpgrade: () => void;
  onSignOut: () => void;
  language?: LanguageCode;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ isPremium, onUpgrade, onSignOut, language = 'en' }) => {
  const t = UI_LABELS[language];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col items-center justify-start w-full max-w-md mx-auto p-6 space-y-8"
    >
      {/* Avatar Section */}
      <div className="flex flex-col items-center space-y-4 mt-8">
        <div className="w-24 h-24 bg-[#9C27B0] rounded-full flex items-center justify-center shadow-xl border-4 border-[#1E1E1E]">
           <span className="text-4xl font-bold text-white">{t.user.charAt(0)}</span>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">{t.user}</h2>
          <p className="text-[#B0B0B0]">user@example.com</p>
        </div>
      </div>

      {/* Subscription Card */}
      <div className="w-full bg-[#1E1E1E] rounded-xl p-6 border border-[#333333] shadow-lg">
        <h3 className="text-lg font-semibold text-[#E0E0E0] mb-4 border-b border-[#333333] pb-2">{t.subscription}</h3>
        
        <div className="flex justify-between items-center mb-6">
          <span className="text-[#B0B0B0]">{t.status}</span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${isPremium ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black' : 'bg-[#333333] text-[#E0E0E0]'}`}>
            {isPremium ? t.premium : t.free}
          </span>
        </div>

        {!isPremium ? (
          <button 
            onClick={onUpgrade}
            className="w-full py-3 rounded-xl flex items-center justify-center gap-2 bg-[#9C27B0] hover:bg-[#7B1FA2] text-white font-bold transition-colors shadow-lg shadow-purple-900/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            <span>{t.upgrade}</span>
          </button>
        ) : (
          <div className="flex items-center justify-between bg-black/20 p-3 rounded-lg">
            <span className="text-slate-300 text-sm">{t.removeAds}</span>
            <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-green-500 cursor-pointer">
              <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition"/>
            </div>
          </div>
        )}
      </div>

      {/* Settings / Actions */}
      <div className="w-full space-y-3">
        <button 
          onClick={onSignOut}
          className="w-full py-3 rounded-xl bg-[#1E1E1E] border border-[#333333] hover:bg-[#2C2C2C] text-red-400 font-semibold transition-colors"
        >
          {t.signOut}
        </button>
      </div>

      <div className="text-center text-xs text-[#666666] mt-auto">
        Periodic Vibes v1.4.0
      </div>
    </motion.div>
  );
};