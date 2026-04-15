export type Outlook = 'Positive' | 'Stable' | 'Negative';
export type RatingAction = 'Upgrade' | 'Downgrade' | 'Affirmed';
export type DriverCategory = 'Financial' | 'Operational' | 'Market' | 'Governance';
export type ImpactLevel = 'Positive' | 'Negative' | 'Neutral';
export type UserRole = 'analyst' | 'admin' | 'viewer';

/** Domain entity — matches API contract exactly */
export interface Issuer {
  id: string;
  name: string;
  industry: string;
  rating: string;
  outlook: Outlook;
  lastUpdated: string;
  country: string;
}

export interface RatingHistory {
  date: string;
  rating: string;
  action: RatingAction;
  rationale: string;
}

export interface KeyDriver {
  id: string;
  category: DriverCategory;
  title: string;
  impact: ImpactLevel;
  score: number; // 0–100
  description: string;
}

export interface AIInsight {
  summary: string;
  confidence: number; // 0–1
  generatedAt: string;
}

export interface IssuerDetail {
  issuer: Issuer;
  ratingHistory: RatingHistory[];
  keyDrivers: KeyDriver[];
  aiInsight: AIInsight;
}
