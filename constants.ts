import { ElementData, ElementCategory } from './types';

// Mapping categories from string (JSON) to Enum (App)
const CATEGORY_MAP: Record<string, ElementCategory> = {
  "diatomic nonmetal": ElementCategory.OtherNonMetal,
  "noble gas": ElementCategory.NobleGas,
  "alkali metal": ElementCategory.AlkaliMetal,
  "alkaline earth metal": ElementCategory.AlkalineEarthMetal,
  "metalloid": ElementCategory.Metalloid,
  "polyatomic nonmetal": ElementCategory.OtherNonMetal,
  "post-transition metal": ElementCategory.PostTransitionMetal,
  "transition metal": ElementCategory.TransitionMetal,
  "lanthanide": ElementCategory.Lanthanide,
  "actinide": ElementCategory.Actinide,
};

// Transformer function to process raw API data
export const parseRawElements = (rawElements: any[]): ElementData[] => {
  return rawElements.map((e: any) => ({
    atomicNumber: e.number,
    symbol: e.symbol,
    name: e.name,
    categoryIndex: CATEGORY_MAP[e.category] ?? ElementCategory.Unknown,
    column: e.xpos,
    row: e.ypos,
    atomicMass: e.atomic_mass,
    density: e.density,
    meltingPoint: e.melt,
    boilingPoint: e.boil,
    phase: e.phase,
    appearance: e.appearance,
    molarHeat: e.molar_heat,
    
    electronConfiguration: e.electron_configuration,
    electronConfigurationSemantic: e.electron_configuration_semantic,
    electronegativity: e.electronegativity_pauling,
    ionizationEnergies: e.ionization_energies || [],
    electronAffinity: e.electron_affinity,
    
    summary: e.summary,
    discoveredBy: e.discovered_by,
    namedBy: e.named_by,
    sourceUrl: e.source,
    
    translations: {}, 
  }));
};

interface StyleDef {
  bg: string;
  text: string;
  hex: string;
}

// Modern High-Contrast Palette
export const CATEGORY_STYLES: Record<number, StyleDef> = {
  [ElementCategory.AlkaliMetal]: { bg: 'bg-[#FF6B6B]', text: 'text-white', hex: '#FF6B6B' },
  [ElementCategory.AlkalineEarthMetal]: { bg: 'bg-[#FFB74D]', text: 'text-white', hex: '#FFB74D' },
  [ElementCategory.TransitionMetal]: { bg: 'bg-[#4FC3F7]', text: 'text-white', hex: '#4FC3F7' },
  [ElementCategory.PostTransitionMetal]: { bg: 'bg-[#90A4AE]', text: 'text-white', hex: '#90A4AE' },
  [ElementCategory.Metalloid]: { bg: 'bg-[#26A69A]', text: 'text-white', hex: '#26A69A' },
  [ElementCategory.OtherNonMetal]: { bg: 'bg-[#66BB6A]', text: 'text-white', hex: '#66BB6A' },
  [ElementCategory.NobleGas]: { bg: 'bg-[#AB47BC]', text: 'text-white', hex: '#AB47BC' },
  [ElementCategory.Lanthanide]: { bg: 'bg-[#BA68C8]', text: 'text-white', hex: '#BA68C8' },
  [ElementCategory.Actinide]: { bg: 'bg-[#E91E63]', text: 'text-white', hex: '#E91E63' },
  [ElementCategory.Unknown]: { bg: 'bg-[#78909C]', text: 'text-white', hex: '#78909C' },
};