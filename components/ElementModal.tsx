import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ElementData } from '../types';
import { CATEGORY_STYLES } from '../constants';
import { AtomVisualizer } from './AtomVisualizer';
import { UI_LABELS, getCategoryName, getElementName, LanguageCode } from '../translations';

interface ElementModalProps {
  element: ElementData | null;
  onClose: () => void;
  language: LanguageCode;
  isPremium: boolean;
  onUpgrade: () => void;
}

export const ElementModal: React.FC<ElementModalProps> = ({ element, onClose, language }) => {
  const t = UI_LABELS[language];
  const style = element ? (CATEGORY_STYLES[element.categoryIndex] || CATEGORY_STYLES[9]) : null;

  const handleCopy = () => {
    if (!element) return;
    const name = getElementName(element.atomicNumber, element.name, language);
    const text = `Element: ${name} (${element.symbol})\n${t.atomicMass}: ${element.atomicMass}\n${t.source}: ${element.sourceUrl}`;
    navigator.clipboard.writeText(text);
    alert(t.copied);
  };

  const handleShare = async () => {
    if (!element) return;
    const name = getElementName(element.atomicNumber, element.name, language);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Periodic Vibes: ${name}`,
          text: `Check out ${name} (${element.symbol}) on Periodic Vibes!`,
          url: window.location.href
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    } else {
      handleCopy();
    }
  };

  const handleWiki = () => {
    if (!element) return;
    window.open(element.sourceUrl || `https://en.wikipedia.org/wiki/${element.name}`, '_blank');
  };

  // Unit Conversion (Kelvin to Celsius)
  const toCelsius = (k: number | null) => {
    if (k === null || k === undefined) return t.unknown;
    return (k - 273.15).toFixed(2) + ' °C';
  };
  
  const formatVal = (v: any, suffix: string = '') => v !== null && v !== undefined ? `${v}${suffix}` : t.unknown;

  const displayName = element ? getElementName(element.atomicNumber, element.name, language) : '';
  const categoryName = element ? getCategoryName(element.categoryIndex, language) : '';

  return (
    <AnimatePresence>
      {element && style && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center px-4"
          role="dialog" 
          aria-modal="true"
        >
          {/* Backdrop */}
          <motion.div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />

          {/* Modal Content - Scrollable container */}
          <motion.div 
            className="w-full max-w-2xl max-h-[90vh] relative flex flex-col z-10 bg-[#161616] border border-[#333333] rounded-2xl shadow-2xl overflow-hidden"
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#333333] bg-[#1E1E1E]/80 backdrop-blur-md">
              <div className="flex items-center gap-3">
                 <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl font-bold text-white shadow-sm ${style.bg}`}>
                    {element.symbol}
                 </div>
                 <div>
                    <h2 className="text-lg font-bold text-white leading-tight">{displayName}</h2>
                    <span className="text-xs text-[#B0B0B0] font-mono">#{element.atomicNumber} • {categoryName}</span>
                 </div>
              </div>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#333333] hover:bg-[#444] flex items-center justify-center transition-colors focus:outline-none"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-hide">
              
              {/* Top Section: Visualizer & Key Stats */}
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="w-full sm:w-1/2 aspect-square bg-black/20 rounded-xl border border-[#333333] relative flex items-center justify-center overflow-hidden shadow-inner">
                   <div className="absolute inset-0 opacity-10 bg-gradient-to-br from-transparent to-current" style={{ color: style.hex }}></div>
                   <div className="w-full h-full scale-110">
                     <AtomVisualizer element={element} />
                   </div>
                </div>
                
                <div className="w-full sm:w-1/2 flex flex-col justify-center space-y-3">
                   <StatRow label={t.atomicMass} value={`${element.atomicMass} u`} />
                   <StatRow label={t.electronConfig} value={element.electronConfigurationSemantic || element.electronConfiguration || 'N/A'} isMono />
                   <StatRow label={t.electronegativity} value={formatVal(element.electronegativity)} />
                   <StatRow label={t.standardState} value={element.phase || t.unknown} />
                   <StatRow label={t.meltingPoint} value={toCelsius(element.meltingPoint)} />
                   <StatRow label={t.boilingPoint} value={toCelsius(element.boilingPoint)} />
                   <StatRow label={t.density} value={formatVal(element.density, element.phase === 'Gas' ? ' g/L' : ' g/cm³')} />
                </div>
              </div>

              <div className="h-px bg-[#333333] w-full" />

              {/* Summary / Uses */}
              <div>
                <h3 className="text-[#9C27B0] font-bold text-sm uppercase tracking-wider mb-2">{t.occurrence}</h3>
                <p className="text-[#E0E0E0] text-sm leading-relaxed text-justify">
                  {element.summary || "No summary available."}
                </p>
                {element.appearance && (
                  <p className="text-[#B0B0B0] text-xs mt-2 italic">
                    {t.appearance}: {element.appearance}
                  </p>
                )}
              </div>

              <div className="h-px bg-[#333333] w-full" />

              {/* History & Discovery */}
              <div className="relative">
                <h3 className="text-[#9C27B0] font-bold text-sm uppercase tracking-wider mb-2">{t.history}</h3>
                <div className="grid grid-cols-1 gap-3 text-sm text-[#E0E0E0]">
                  <div>
                    <span className="text-[#888888] block text-xs">{t.discoveredBy}</span>
                    <span className="font-semibold text-white">
                      {element.discoveredBy || t.unknown}
                    </span>
                  </div>
                  
                  {element.namedBy && (
                    <div>
                      <span className="text-[#888888] block text-xs">{t.namedBy}</span>
                      <span className="font-semibold text-white">{element.namedBy}</span>
                    </div>
                  )}

                  <div className="pt-1">
                     <span className="text-[#888888] block text-xs mb-1">{t.source}</span>
                     <a href={element.sourceUrl} target="_blank" rel="noreferrer" className="text-[#9C27B0] hover:underline truncate block flex items-center gap-1">
                       <span className="truncate">{element.sourceUrl}</span>
                       <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                     </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-[#333333] bg-[#1E1E1E]/80 backdrop-blur-md flex gap-3">
              <ActionButton 
                icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>}
                label={t.copy}
                onClick={handleCopy}
              />
              <ActionButton 
                icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>}
                label={t.share}
                onClick={handleShare}
              />
              <ActionButton 
                icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>}
                label={t.grokipedia}
                onClick={handleWiki}
                secondary
              />
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const StatRow: React.FC<{ label: string; value: string; isMono?: boolean }> = ({ label, value, isMono }) => (
  <div className="flex justify-between items-center py-1 border-b border-[#333333]/50 last:border-0">
    <span className="text-[#888888] text-xs font-medium uppercase tracking-wide">{label}</span>
    <span className={`text-[#E0E0E0] text-sm ${isMono ? 'font-mono' : 'font-semibold'}`}>{value}</span>
  </div>
);

const ActionButton: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; isPremium?: boolean; secondary?: boolean }> = ({ icon, label, onClick, isPremium, secondary }) => (
  <button 
    onClick={onClick}
    className={`
      flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all active:scale-95
      ${secondary 
        ? 'bg-[#333333] hover:bg-[#444] text-[#E0E0E0]' 
        : 'bg-[#9C27B0] hover:bg-[#7B1FA2] text-white shadow-lg shadow-purple-900/20'
      }
    `}
  >
    {icon}
    <span>{label}</span>
  </button>
);