import React, { useState, useEffect } from 'react';
import { PeriodicTable } from './components/PeriodicTable';
import { PeriodicTable3D, ViewMode3D } from './components/PeriodicTable3D';
import { ElementModal } from './components/ElementModal';
import { SearchBar } from './components/SearchBar';
import { BannerAd } from './components/BannerAd';
import { ProfileView } from './components/ProfileView';
import { parseRawElements } from './constants';
import { ElementData } from './types';
import { LANGUAGES, LanguageCode, UI_LABELS } from './translations';

function App() {
  const [elements, setElements] = useState<ElementData[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedElement, setSelectedElement] = useState<ElementData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Initialize language from localStorage or default to 'en'
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('app_language');
    if (saved && LANGUAGES.some(l => l.code === saved)) {
      return saved as LanguageCode;
    }
    return 'en';
  });
  
  const [currentView, setCurrentView] = useState<'table' | 'profile'>('table');
  const [is3D, setIs3D] = useState(false);
  const [view3D, setView3D] = useState<ViewMode3D>('table3d');
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    localStorage.setItem('app_language', language);
  }, [language]);

  useEffect(() => {
    // Fetch data dynamically to avoid import errors
    fetch('https://raw.githubusercontent.com/Bowserinator/Periodic-Table-JSON/master/PeriodicTableJSON.json')
      .then(response => response.json())
      .then(data => {
        const parsed = parseRawElements(data.elements);
        setElements(parsed);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading data:', err);
        setLoading(false);
      });
  }, []);

  const handleUpgrade = () => {
    // Simulate payment flow
    const confirmed = window.confirm(UI_LABELS[language].upgrade);
    if (confirmed) {
      setIsPremium(true);
    }
  };

  const handleSignOut = () => {
    alert(UI_LABELS[language].signOut);
    setCurrentView('table');
  };

  const handleViewToggle = (is3dMode: boolean) => {
    setIs3D(is3dMode);
    if (currentView === 'profile') setCurrentView('table');
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="h-screen w-full bg-[#0A0A0A] flex flex-col items-center justify-center gap-6 text-white">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 border-4 border-[#333333] rounded-full"></div>
          <div className="absolute inset-0 border-4 border-[#9C27B0] border-t-transparent rounded-full animate-spin"></div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight">{UI_LABELS[language].appTitle || "Periodic Vibes"}</h2>
          <p className="text-[#B0B0B0] text-sm animate-pulse">{UI_LABELS[language].loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0A0A0A] text-white selection:bg-[#9C27B0] selection:text-white overflow-hidden">
      
      {/* AppBar / Header */}
      <header className="shrink-0 w-full z-40 bg-[#121212] border-b border-[#333333] shadow-md relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          
          {/* Left: Logo & Title */}
          <div 
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group"
            onClick={() => {
              setCurrentView('table');
              setIs3D(false);
            }}
          >
             <div className="w-10 h-10 flex items-center justify-center text-lg font-bold bg-[#9C27B0] rounded-xl shadow-lg z-10 group-hover:bg-[#7B1FA2] transition-colors">
               Pv
             </div>
             <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-white hidden sm:block">
               Periodic Vibes
             </h1>
          </div>
          
          {/* Center: Search (Only in 2D Table View) */}
          <div className={`flex-1 max-w-sm transition-opacity duration-300 flex justify-center ${currentView === 'profile' || is3D ? 'opacity-0 pointer-events-none hidden sm:flex' : 'opacity-100'}`}>
             <SearchBar value={searchTerm} onChange={setSearchTerm} language={language} />
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* View Mode Toggle (2D/3D) */}
            <div className={`flex bg-[#1E1E1E] rounded-lg p-1 border border-[#333333] ${currentView === 'profile' ? 'hidden' : ''}`}>
              <button 
                onClick={() => handleViewToggle(false)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${!is3D ? 'bg-[#333333] text-white' : 'text-[#888] hover:text-white'}`}
              >
                {UI_LABELS[language].view2D || "2D"}
              </button>
              <button 
                onClick={() => handleViewToggle(true)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${is3D ? 'bg-[#9C27B0] text-white' : 'text-[#888] hover:text-white'}`}
              >
                {UI_LABELS[language].view3D || "3D"}
              </button>
            </div>

            {/* 3D Controls (Visible only in 3D mode) */}
            {is3D && currentView !== 'profile' && (
              <div className="hidden md:flex bg-[#1E1E1E] rounded-lg p-1 border border-[#333333]">
                 {(['table3d', 'sphere3d', 'helix3d', 'grid3d'] as ViewMode3D[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setView3D(mode)}
                      className={`p-2 rounded-md transition-colors ${view3D === mode ? 'text-[#9C27B0] bg-[#333333]' : 'text-[#888] hover:text-white'}`}
                      title={mode}
                    >
                      {mode === 'table3d' && <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>}
                      {mode === 'sphere3d' && <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>}
                      {mode === 'helix3d' && <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>} 
                      {/* Using lightning for helix as abstract representation */}
                      {mode === 'grid3d' && <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>}
                    </button>
                 ))}
              </div>
            )}
            
            {/* Language Selector */}
            <div className="relative">
               <select 
                 value={language} 
                 onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                 className="bg-[#1E1E1E] border border-[#333333] text-white text-xs sm:text-sm rounded-lg focus:outline-none focus:border-[#9C27B0] focus:ring-1 focus:ring-[#9C27B0] block w-full appearance-none py-2 pl-3 pr-8 cursor-pointer font-semibold transition-colors hover:bg-[#252525]"
               >
                 {LANGUAGES.map(lang => (
                   <option key={lang.code} value={lang.code} className="bg-[#1E1E1E]">{lang.label}</option>
                 ))}
               </select>
               {/* Arrow */}
               <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[#B0B0B0]">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
               </div>
            </div>

            {/* Profile Button */}
            <button 
              onClick={() => setCurrentView(currentView === 'table' ? 'profile' : 'table')}
              className="w-10 h-10 rounded-full bg-[#1E1E1E] border border-[#333333] hover:bg-[#333333] flex items-center justify-center transition-colors shadow-sm active:scale-95"
              aria-label={UI_LABELS[language].profile}
            >
              <span className="text-sm font-bold text-[#9C27B0]">U</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col items-center relative overflow-hidden">
        {currentView === 'profile' ? (
          <div className="flex-1 w-full overflow-y-auto">
            <ProfileView 
              isPremium={isPremium} 
              onUpgrade={handleUpgrade} 
              onSignOut={handleSignOut}
              language={language}
            />
          </div>
        ) : is3D ? (
           <div className="flex-1 w-full h-full relative">
              <PeriodicTable3D 
                 elements={elements} 
                 onElementClick={setSelectedElement}
                 viewMode={view3D}
                 language={language}
              />
              {/* Mobile 3D Controls Overlay */}
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex md:hidden bg-[#1E1E1E]/90 backdrop-blur border border-[#333333] rounded-full p-2 gap-2 shadow-2xl">
                 {(['table3d', 'sphere3d', 'helix3d', 'grid3d'] as ViewMode3D[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setView3D(mode)}
                      className={`p-2 rounded-full transition-colors ${view3D === mode ? 'bg-[#9C27B0] text-white' : 'text-[#888]'}`}
                    >
                      {mode === 'table3d' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>}
                      {mode === 'sphere3d' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>}
                      {mode === 'helix3d' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                      {mode === 'grid3d' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>}
                    </button>
                 ))}
              </div>
           </div>
        ) : (
           <div className="flex-1 w-full max-w-[1600px] flex flex-col p-2 sm:p-6 overflow-y-auto">
              <PeriodicTable 
                elements={elements} 
                onElementClick={setSelectedElement}
                searchTerm={searchTerm}
                language={language}
              />
              <div className="text-center text-[#666666] text-sm mt-4 pb-8 shrink-0">
                 {UI_LABELS[language].tapToExplore}
              </div>
           </div>
        )}
      </main>
      
      {/* Banner Ad (Bottom safe area) */}
      {!isPremium && <BannerAd />}

      {/* Detail Modal */}
      <ElementModal 
        element={selectedElement} 
        onClose={() => setSelectedElement(null)} 
        language={language}
        isPremium={isPremium}
        onUpgrade={handleUpgrade}
      />
    </div>
  );
}

export default App;