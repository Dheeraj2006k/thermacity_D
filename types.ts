
export interface WeatherData {
  condition: string;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
}

export interface ScientificMetrics {
  population: number; // In millions
  popDensity: number; // people per km2
  area: number; // km2
  avgElevation: number; // meters
  builtUpPercentage: number; // % from GHSL (Global Human Settlement Layer)
  avgNdvi: number; // -1 to 1 (Normalized Difference Vegetation Index)
  historicalAvgTemp: number; // Celsius
  riskScore: number; // 0-100 Integrated Climate Risk
}

export interface CountryData {
  id: string;
  name: string;
  temp: number;
  uhiDelta: number; 
  metrics: ScientificMetrics;
  weather: WeatherData;
}

export interface StateData {
  id: string;
  name: string;
  countryId: string;
  temp: number;
  uhiDelta: number;
  metrics: ScientificMetrics;
  weather: WeatherData;
}

export interface DistrictData {
  id: string;
  name: string;
  stateId: string;
  temp: number;
  uhiDelta: number;
  metrics: ScientificMetrics;
}

export interface MitigationFactors {
  treeCover: number; 
  coolRoofs: number; 
}

export type SearchResultType = 'Page' | 'Country' | 'State' | 'Disaster' | 'Tool' | 'Continent' | 'City';

export interface SearchResult {
  id: string;
  name: string;
  type: SearchResultType;
  route: string;
  tags?: string[];
  bounds?: [[number, number], [number, number]]; // For continents/regions
}

export interface DisasterRank {
  countryId: string;
  countryName: string;
  riskScore: number;
  vulnerability: 'Low' | 'Moderate' | 'High' | 'Severe';
  factors: string[];
  dataSources: string[];
}

export type UserRole = 'Planner' | 'Government Official' | 'Researcher' | 'Student' | 'Environmentalist' | 'Other';

export interface UserActivity {
  areaName: string;
  areaId: string;
  actionType: 'VIEW' | 'SIMULATION' | 'REPORT';
  timestamp: number;
}

export interface UserProfile {
  username: string;
  role: UserRole;
  activity: UserActivity[];
  stats: {
    areasAnalyzed: number;
    simulationsCompleted: number;
    reportsGenerated: number;
  };
}

export interface UserSession {
  isLoggedIn: boolean;
  user?: UserProfile;
}
