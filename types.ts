export interface ElementData {
  atomicNumber: number;
  symbol: string;
  name: string;
  categoryIndex: number;
  column: number;
  row: number;
  atomicMass: number;
  density: number | null;
  meltingPoint: number | null; // Kelvin in JSON
  boilingPoint: number | null; // Kelvin in JSON
  phase: string;
  appearance: string | null;
  molarHeat: number | null;
  
  // Extended Scientific Properties
  electronConfiguration: string;
  electronConfigurationSemantic: string;
  electronegativity: number | null; // Pauling scale
  atomicRadius?: number | null; 
  ionizationEnergies: number[];
  electronAffinity: number | null;
  
  summary: string;
  discoveredBy: string | null;
  namedBy: string | null;
  sourceUrl: string;
  
  translations?: {
    [key: string]: string;
  };
}

export enum ElementCategory {
  OtherNonMetal = 0,
  NobleGas = 1,
  AlkaliMetal = 2,
  AlkalineEarthMetal = 3,
  Metalloid = 4,
  PostTransitionMetal = 5,
  TransitionMetal = 6,
  Lanthanide = 7,
  Actinide = 8,
  Unknown = 9,
}