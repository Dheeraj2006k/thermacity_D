
import { ScientificMetrics, MitigationFactors } from '../types';

export interface StrategyEvaluation {
  name: string;
  effectiveness: number; // 0-100
  tempReduction: number; // Celsius
  costLevel: 'Low' | 'Medium' | 'High';
  areaRequired: string;
  feasibility: number; // 0-100
  coBenefits: string;
  energySavings: string;
  score: number;
}

export interface MitigationStrategy {
  id: string;
  name: string;
  concept: string;
  inputs: string[];
  outcomes: string[];
  baseTempReduction: number;
  baseCost: 'Low' | 'Medium' | 'High';
}

export const STRATEGIES: MitigationStrategy[] = [
  {
    id: 'green_roofs',
    name: 'Green Roofs & Green Walls',
    concept: 'Vegetation layers on building envelopes to provide insulation and evaporative cooling.',
    inputs: ['Building Density', 'Existing Vegetation'],
    outcomes: ['Lower building energy demand', 'Reduced storm water runoff'],
    baseTempReduction: 2.5,
    baseCost: 'Medium'
  },
  {
    id: 'sponge_city',
    name: 'Sponge City Concept',
    concept: 'Permeable pavements and rain gardens to manage urban hydrology and cool surfaces.',
    inputs: ['Land Availability', 'Pop Density'],
    outcomes: ['Flood mitigation', 'Groundwater recharge'],
    baseTempReduction: 1.8,
    baseCost: 'High'
  },
  {
    id: 'self_shading',
    name: 'Self-Shading Building Design',
    concept: 'Architectural geometry that minimizes direct solar gain through overhangs and orientation.',
    inputs: ['Building Density'],
    outcomes: ['Passive cooling', 'Reduced HVAC load'],
    baseTempReduction: 1.5,
    baseCost: 'Medium'
  },
  {
    id: 'waste_heat',
    name: 'Waste Heat Recovery',
    concept: 'Capturing thermal exhaust from industrial/HVAC systems for productive use.',
    inputs: ['Building Density', 'Urban Typology'],
    outcomes: ['Efficiency gains', 'Reduced localized heating'],
    baseTempReduction: 0.8,
    baseCost: 'High'
  },
  {
    id: 'water_bodies',
    name: 'Artificial Water Bodies',
    concept: 'Strategic placement of ponds and fountains to create micro-climate cooling zones.',
    inputs: ['Free Land', 'Humidity'],
    outcomes: ['Aesthetic value', 'Significant local cooling'],
    baseTempReduction: 3.2,
    baseCost: 'Medium'
  },
  {
    id: 'green_spaces',
    name: 'Urban Green Spaces',
    concept: 'Large scale tree plantation and park development for canopy shade.',
    inputs: ['Free Land', 'Population Density'],
    outcomes: ['Biodiversity', 'Social wellbeing'],
    baseTempReduction: 4.0,
    baseCost: 'Low'
  },
  {
    id: 'cool_materials',
    name: 'Heat-Resilient Cool Materials',
    concept: 'High-albedo coatings and materials to reflect solar radiation.',
    inputs: ['Building Density', 'Albedo Strategy'],
    outcomes: ['Reduced surface temp', 'Immediate deployment'],
    baseTempReduction: 2.0,
    baseCost: 'Low'
  }
];

/**
 * Deterministic Scoring Model
 * Strategy Score = w1(BuildComp) + w2(LandComp) + w3(TempPot) + w4(CostFeas) + w5(PopImpact)
 */
export const evaluateMitigation = (
  metrics: ScientificMetrics, 
  temp: number,
  mitigation: MitigationFactors
): StrategyEvaluation[] => {
  const buildingDensity = metrics.builtUpPercentage;
  const freeLand = Math.max(0, 100 - buildingDensity);
  const ndvi = metrics.avgNdvi;
  const popDensity = metrics.popDensity;

  // Weights
  const w = { build: 0.25, land: 0.25, temp: 0.2, cost: 0.15, pop: 0.15 };

  return STRATEGIES.map(strategy => {
    let buildComp = 50;
    let landComp = 50;
    let costFeas = strategy.baseCost === 'Low' ? 90 : strategy.baseCost === 'Medium' ? 60 : 30;

    // Rule-based modifiers
    switch(strategy.id) {
      case 'green_roofs':
        buildComp = buildingDensity > 60 ? 95 : 50;
        landComp = 80; // Doesn't need land
        break;
      case 'sponge_city':
        landComp = freeLand > 20 ? 80 : 40;
        buildComp = 60;
        break;
      case 'self_shading':
        buildComp = buildingDensity > 50 ? 90 : 40;
        landComp = 100; // Zero land needed
        break;
      case 'water_bodies':
        landComp = freeLand > 30 ? 90 : 20;
        break;
      case 'green_spaces':
        landComp = freeLand > 40 ? 95 : 10;
        break;
      case 'cool_materials':
        buildComp = buildingDensity > 30 ? 90 : 60;
        landComp = 100;
        break;
    }

    const tempPot = (strategy.baseTempReduction / 4) * 100;
    const popImpact = (popDensity / 1000) * 10 + 50; // Higher density = higher impact

    const score = (
      (buildComp * w.build) + 
      (landComp * w.land) + 
      (tempPot * w.temp) + 
      (costFeas * w.cost) + 
      (popImpact * w.pop)
    );

    const effectiveness = Math.min(100, score * (1 + (1 - ndvi) * 0.2)); // Effectiveness increases if current veg is low
    
    return {
      name: strategy.name,
      effectiveness: Math.round(effectiveness),
      tempReduction: parseFloat((strategy.baseTempReduction * (effectiveness / 100)).toFixed(1)),
      costLevel: strategy.baseCost,
      areaRequired: strategy.id.includes('green') ? `${Math.round(buildingDensity * 0.4)}% build` : `${Math.round(freeLand * 0.2)}% free`,
      feasibility: Math.round(score),
      coBenefits: strategy.outcomes[0],
      energySavings: `${Math.round(strategy.baseTempReduction * 4)}%`,
      score
    };
  }).sort((a, b) => b.score - a.score);
};

export const getUrbanTypology = (metrics: ScientificMetrics): string => {
  if (metrics.builtUpPercentage > 75) return 'Dense Urban / Corporate';
  if (metrics.builtUpPercentage > 50) return 'Mixed Residential';
  if (metrics.builtUpPercentage < 30 && metrics.avgNdvi < 0.2) return 'Industrial / Arid';
  return 'Suburban Residential';
};
