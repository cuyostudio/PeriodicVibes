import React, { useState, useRef, useLayoutEffect, useCallback, useMemo } from 'react';
import { ElementData, ElementCategory } from '../types';
import { ElementCard } from './ElementCard';
import { getElementName, getCategoryName, LanguageCode } from '../translations';

interface PeriodicTableProps {
  elements: ElementData[];
  onElementClick: (element: ElementData) => void;
  searchTerm: string;
  language: LanguageCode;
}

export const PeriodicTable: React.FC<PeriodicTableProps> = ({ elements, onElementClick, searchTerm, language }) => {
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef<{ left: number; top: number } | null>(null);

  // Gesture state
  const gesture = useRef<{
    startDist: number;
    startZoom: number;
    contentStartX: number; 
    contentStartY: number;
  } | null>(null);

  // Apply scroll correction after zoom updates layout
  useLayoutEffect(() => {
    if (pendingScroll.current && containerRef.current) {
      containerRef.current.scrollLeft = pendingScroll.current.left;
      containerRef.current.scrollTop = pendingScroll.current.top;
      pendingScroll.current = null;
    }
  }, [zoom]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && containerRef.current) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      
      // Center of the two fingers in viewport coordinates
      const cx = (t1.clientX + t2.clientX) / 2;
      const cy = (t1.clientY + t2.clientY) / 2;
      
      const rect = containerRef.current.getBoundingClientRect();
      const viewportX = cx - rect.left;
      const viewportY = cy - rect.top;
      
      // Calculate point on content under pinch center
      const contentStartX = (containerRef.current.scrollLeft + viewportX) / zoom;
      const contentStartY = (containerRef.current.scrollTop + viewportY) / zoom;

      gesture.current = {
        startDist: dist,
        startZoom: zoom,
        contentStartX,
        contentStartY,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && gesture.current && containerRef.current) {
      // Prevent browser default zoom
      if (e.cancelable) e.preventDefault();

      const t1 = e.touches[0];
      const t2 = e.touches[1];
      
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      
      if (gesture.current.startDist < 10) return;

      const ratio = dist / gesture.current.startDist;
      
      let newZoom = gesture.current.startZoom * ratio;
      newZoom = Math.min(Math.max(newZoom, 0.5), 3.0);
      
      const cx = (t1.clientX + t2.clientX) / 2;
      const cy = (t1.clientY + t2.clientY) / 2;
      
      const rect = containerRef.current.getBoundingClientRect();
      const viewportX = cx - rect.left;
      const viewportY = cy - rect.top;

      const newScrollLeft = gesture.current.contentStartX * newZoom - viewportX;
      const newScrollTop = gesture.current.contentStartY * newZoom - viewportY;

      if (Math.abs(newZoom - zoom) > 0.005) {
         pendingScroll.current = { left: newScrollLeft, top: newScrollTop };
         setZoom(newZoom);
      } else {
         containerRef.current.scrollLeft = newScrollLeft;
         containerRef.current.scrollTop = newScrollTop;
      }
    }
  };
  
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (gesture.current && e.touches.length < 2) {
      gesture.current = null;
    }
  };

  const isMatch = useCallback((element: ElementData) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    
    // Check English name
    if (element.name.toLowerCase().includes(term)) return true;
    
    // Check Translated Name
    const translatedName = getElementName(element.atomicNumber, element.name, language);
    if (translatedName.toLowerCase().includes(term)) return true;

    // Check Symbol and Number
    return (
      element.symbol.toLowerCase().includes(term) ||
      element.atomicNumber.toString().includes(term)
    );
  }, [searchTerm, language]);

  const hasSearch = searchTerm.length > 0;

  // Separate elements into Main Table, Lanthanides, and Actinides
  const { mainElements, lanthanides, actinides } = useMemo(() => {
    const main: ElementData[] = [];
    const lanth: ElementData[] = [];
    const act: ElementData[] = [];

    elements.forEach(element => {
      const n = element.atomicNumber;
      if (n >= 57 && n <= 71) {
        lanth.push(element);
      } else if (n >= 89 && n <= 103) {
        act.push(element);
      } else {
        main.push(element);
      }
    });

    return {
      mainElements: main,
      lanthanides: lanth.sort((a, b) => a.atomicNumber - b.atomicNumber),
      actinides: act.sort((a, b) => a.atomicNumber - b.atomicNumber),
    };
  }, [elements]);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full overflow-auto pb-4 pt-2 px-2 scrollbar-hide touch-none sm:touch-pan-x sm:touch-pan-y"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: 'none' }}
      role="region"
      aria-label="Periodic Table of Elements"
    >
      <div 
        className="grid gap-1 sm:gap-2 mx-auto origin-top-left"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
          // 7 main rows + 1 gap row + 2 series rows = 10 rows
          gridTemplateRows: 'repeat(10, minmax(0, 1fr))', 
          minWidth: '1000px', 
          maxWidth: '1400px',
          // @ts-ignore
          zoom: zoom, 
          MozTransform: `scale(${zoom})`, 
          MozTransformOrigin: '0 0',
          width: typeof (window as any).InstallTrigger !== 'undefined' ? `${100/zoom}%` : undefined
        }}
      >
        {/* Main Table Elements */}
        {mainElements.map((element) => {
          const matched = isMatch(element);
          return (
            <ElementCard
              key={element.symbol}
              element={element}
              onClick={onElementClick}
              isDimmed={hasSearch && !matched}
              language={language}
            />
          );
        })}
        
        {/* Placeholder Labels in Main Table */}
        <div style={{ gridColumn: '3', gridRow: '6' }} className="flex items-center justify-center opacity-30 text-xs pointer-events-none text-white font-mono" aria-hidden="true">
           57-71
        </div>
         <div style={{ gridColumn: '3', gridRow: '7' }} className="flex items-center justify-center opacity-30 text-xs pointer-events-none text-white font-mono" aria-hidden="true">
           89-103
        </div>

        {/* Lanthanides Label */}
        <div 
           style={{ gridColumn: '1 / span 2', gridRow: '9' }} 
           className="flex items-center justify-end pr-2 text-[0.6rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider self-center"
           aria-hidden="true"
        >
          {getCategoryName(ElementCategory.Lanthanide, language)}
        </div>

        {/* Lanthanides Row (Row 9, starting Col 3) */}
        {lanthanides.map((element, index) => {
          const matched = isMatch(element);
          // Force layout position
          const positionedElement = { ...element, row: 9, column: 3 + index };
          return (
            <ElementCard
              key={element.symbol}
              element={positionedElement}
              onClick={onElementClick}
              isDimmed={hasSearch && !matched}
              language={language}
            />
          );
        })}

        {/* Actinides Label */}
        <div 
           style={{ gridColumn: '1 / span 2', gridRow: '10' }} 
           className="flex items-center justify-end pr-2 text-[0.6rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider self-center"
           aria-hidden="true"
        >
          {getCategoryName(ElementCategory.Actinide, language)}
        </div>

        {/* Actinides Row (Row 10, starting Col 3) */}
        {actinides.map((element, index) => {
          const matched = isMatch(element);
          // Force layout position
          const positionedElement = { ...element, row: 10, column: 3 + index };
          return (
            <ElementCard
              key={element.symbol}
              element={positionedElement}
              onClick={onElementClick}
              isDimmed={hasSearch && !matched}
              language={language}
            />
          );
        })}

      </div>
    </div>
  );
};