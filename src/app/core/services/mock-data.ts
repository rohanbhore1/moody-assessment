import { Issuer, IssuerDetail, RatingHistory, KeyDriver, AIInsight } from '../models/issuer.model';

export const MOCK_ISSUERS: Issuer[] = [
  {
    id: 'issuer-001',
    name: 'Apple Inc.',
    industry: 'Technology',
    rating: 'Aaa',
    outlook: 'Stable',
    lastUpdated: '2024-11-15T10:00:00Z',
    country: 'United States',
  },
  {
    id: 'issuer-002',
    name: 'Tesla Inc.',
    industry: 'Automotive',
    rating: 'Ba1',
    outlook: 'Positive',
    lastUpdated: '2024-10-28T14:30:00Z',
    country: 'United States',
  },
  {
    id: 'issuer-003',
    name: 'Deutsche Bank AG',
    industry: 'Banking',
    rating: 'Baa2',
    outlook: 'Negative',
    lastUpdated: '2024-12-01T09:15:00Z',
    country: 'Germany',
  },
  {
    id: 'issuer-004',
    name: 'Microsoft Corporation',
    industry: 'Technology',
    rating: 'Aaa',
    outlook: 'Stable',
    lastUpdated: '2024-11-20T11:00:00Z',
    country: 'United States',
  },
  {
    id: 'issuer-005',
    name: 'Toyota Motor Corp.',
    industry: 'Automotive',
    rating: 'Aa3',
    outlook: 'Stable',
    lastUpdated: '2024-10-10T08:00:00Z',
    country: 'Japan',
  },
  {
    id: 'issuer-006',
    name: 'Goldman Sachs Group',
    industry: 'Banking',
    rating: 'A1',
    outlook: 'Stable',
    lastUpdated: '2024-11-05T13:45:00Z',
    country: 'United States',
  },
  {
    id: 'issuer-007',
    name: 'Amazon.com Inc.',
    industry: 'Technology',
    rating: 'A1',
    outlook: 'Positive',
    lastUpdated: '2024-12-03T16:00:00Z',
    country: 'United States',
  },
  {
    id: 'issuer-008',
    name: 'Volkswagen AG',
    industry: 'Automotive',
    rating: 'A3',
    outlook: 'Negative',
    lastUpdated: '2024-09-22T10:30:00Z',
    country: 'Germany',
  },
  {
    id: 'issuer-009',
    name: 'HSBC Holdings plc',
    industry: 'Banking',
    rating: 'Aa3',
    outlook: 'Stable',
    lastUpdated: '2024-11-18T12:00:00Z',
    country: 'United Kingdom',
  },
  {
    id: 'issuer-010',
    name: 'Netflix Inc.',
    industry: 'Technology',
    rating: 'Ba3',
    outlook: 'Positive',
    lastUpdated: '2024-10-15T09:00:00Z',
    country: 'United States',
  },
];

const APPLE_HISTORY: RatingHistory[] = [
  {
    date: '2024-11-15',
    rating: 'Aaa',
    action: 'Affirmed',
    rationale: 'Strong cash generation and market leadership across product segments.',
  },
  {
    date: '2023-08-10',
    rating: 'Aaa',
    action: 'Affirmed',
    rationale: 'Continued robust services revenue growth offsets hardware cyclicality.',
  },
  {
    date: '2022-03-22',
    rating: 'Aaa',
    action: 'Upgrade',
    rationale:
      'Upgraded from Aa1 based on exceptional balance sheet strength and $90B buyback program.',
  },
];

const TESLA_HISTORY: RatingHistory[] = [
  {
    date: '2024-10-28',
    rating: 'Ba1',
    action: 'Upgrade',
    rationale: 'Improving profitability trajectory and scaling of energy storage business.',
  },
  {
    date: '2023-06-14',
    rating: 'Ba2',
    action: 'Upgrade',
    rationale: 'Upgraded from Ba3; successful execution of manufacturing ramp and positive FCF.',
  },
  {
    date: '2022-01-10',
    rating: 'Ba3',
    action: 'Affirmed',
    rationale: 'Speculative grade maintained due to execution risks in expansion markets.',
  },
];

const DB_HISTORY: RatingHistory[] = [
  {
    date: '2024-12-01',
    rating: 'Baa2',
    action: 'Affirmed',
    rationale: 'Legacy litigation provisions and elevated CRE exposure weigh on outlook.',
  },
  {
    date: '2024-04-05',
    rating: 'Baa2',
    action: 'Downgrade',
    rationale: 'Downgraded from Baa1; strategic restructuring costs and NIM pressure.',
  },
  {
    date: '2023-09-20',
    rating: 'Baa1',
    action: 'Affirmed',
    rationale: 'Capital ratios adequate; watchlisted for restructuring outcome.',
  },
];

const APPLE_DRIVERS: KeyDriver[] = [
  {
    id: 'apl-d1',
    category: 'Financial',
    title: 'Free Cash Flow Generation',
    impact: 'Positive',
    score: 95,
    description: 'Consistent annual FCF exceeding $90B supports dividend and buyback programs.',
  },
  {
    id: 'apl-d2',
    category: 'Market',
    title: 'Ecosystem Lock-In',
    impact: 'Positive',
    score: 90,
    description: 'High switching costs driven by tight hardware-software-services integration.',
  },
  {
    id: 'apl-d3',
    category: 'Financial',
    title: 'Hardware Revenue Cyclicality',
    impact: 'Negative',
    score: 35,
    description: 'iPhone refresh cycles create revenue lumpiness in down years.',
  },
  {
    id: 'apl-d4',
    category: 'Operational',
    title: 'Supply Chain Concentration',
    impact: 'Negative',
    score: 40,
    description:
      'Heavy reliance on TSMC and Asia-Pacific manufacturing introduces geopolitical risk.',
  },
  {
    id: 'apl-d5',
    category: 'Governance',
    title: 'Capital Allocation Discipline',
    impact: 'Positive',
    score: 88,
    description: 'Shareholder-friendly policies with strong governance and transparent reporting.',
  },
];

const TESLA_DRIVERS: KeyDriver[] = [
  {
    id: 'tsl-d1',
    category: 'Market',
    title: 'EV Market Share Growth',
    impact: 'Positive',
    score: 72,
    description: 'Expanding global EV adoption and Supercharger network monetization opportunity.',
  },
  {
    id: 'tsl-d2',
    category: 'Financial',
    title: 'Automotive Gross Margin Compression',
    impact: 'Negative',
    score: 38,
    description: 'Aggressive price cuts reduced automotive gross margins to below 18%.',
  },
  {
    id: 'tsl-d3',
    category: 'Operational',
    title: 'Gigafactory Scaling',
    impact: 'Positive',
    score: 65,
    description: 'Berlin and Texas factories approaching target throughput, reducing unit costs.',
  },
  {
    id: 'tsl-d4',
    category: 'Governance',
    title: 'CEO Concentration Risk',
    impact: 'Negative',
    score: 30,
    description: 'Key-man dependency and management distraction from non-automotive ventures.',
  },
];

const DB_DRIVERS: KeyDriver[] = [
  {
    id: 'db-d1',
    category: 'Financial',
    title: 'Net Interest Margin',
    impact: 'Neutral',
    score: 52,
    description: 'Rate environment provides NIM support but repricing risk in 2025 rate cuts.',
  },
  {
    id: 'db-d2',
    category: 'Operational',
    title: 'CRE Loan Book Exposure',
    impact: 'Negative',
    score: 28,
    description:
      'EUR 35B commercial real estate portfolio with elevated watch-list items in US office.',
  },
  {
    id: 'db-d3',
    category: 'Financial',
    title: 'CET1 Capital Ratio',
    impact: 'Positive',
    score: 74,
    description: 'CET1 ratio of 13.8% provides adequate buffer above minimum requirements.',
  },
  {
    id: 'db-d4',
    category: 'Governance',
    title: 'Regulatory Compliance Framework',
    impact: 'Neutral',
    score: 58,
    description: 'Ongoing remediation of AML/KYC deficiencies; progress noted but not complete.',
  },
];

export const MOCK_ISSUER_DETAILS: Record<string, IssuerDetail> = {
  'issuer-001': {
    issuer: MOCK_ISSUERS[0],
    ratingHistory: APPLE_HISTORY,
    keyDrivers: APPLE_DRIVERS,
    aiInsight: {
      summary:
        'Apple maintains exceptional credit quality anchored by its $167B cash position and diversified revenue from services. AI-driven product differentiation (Apple Intelligence) is expected to accelerate iPhone upgrade cycles in 2025–2026, supporting mid-single-digit revenue growth. Primary risk remains US-China trade policy affecting hardware supply chains.',
      confidence: 0.91,
      generatedAt: '2024-12-10T08:00:00Z',
    },
  },
  'issuer-002': {
    issuer: MOCK_ISSUERS[1],
    ratingHistory: TESLA_HISTORY,
    keyDrivers: TESLA_DRIVERS,
    aiInsight: {
      summary:
        'Tesla is on a positive trajectory driven by energy storage growth (Megapack backlog >$14B) and the anticipated lower-cost vehicle platform. However, automotive margin recovery remains the key near-term variable. The next 6 months of pricing discipline will be critical to a potential Ba1 → Baa3 upgrade path.',
      confidence: 0.76,
      generatedAt: '2024-12-10T08:00:00Z',
    },
  },
  'issuer-003': {
    issuer: MOCK_ISSUERS[2],
    ratingHistory: DB_HISTORY,
    keyDrivers: DB_DRIVERS,
    aiInsight: {
      summary:
        'Deutsche Bank faces near-term headwinds from legacy litigation (Postbank acquisition dispute) and a CRE portfolio under stress. While capital ratios are adequate, the negative outlook reflects uncertainty around the 2025 cost restructuring outcome. A return to Baa1 requires successful cost reduction and litigation settlement by end-2025.',
      confidence: 0.68,
      generatedAt: '2024-12-10T08:00:00Z',
    },
  },
};

// Fallback for issuers without explicit detail entries
MOCK_ISSUERS.forEach((issuer) => {
  if (!MOCK_ISSUER_DETAILS[issuer.id]) {
    MOCK_ISSUER_DETAILS[issuer.id] = {
      issuer,
      ratingHistory: [
        {
          date: issuer.lastUpdated.split('T')[0],
          rating: issuer.rating,
          action: 'Affirmed',
          rationale: 'Rating affirmed based on stable credit fundamentals.',
        },
      ],
      keyDrivers: [
        {
          id: `${issuer.id}-d1`,
          category: 'Financial',
          title: 'Core Financial Performance',
          impact: 'Positive',
          score: 70,
          description: 'Stable revenue and margin trends supporting current rating.',
        },
        {
          id: `${issuer.id}-d2`,
          category: 'Market',
          title: 'Competitive Position',
          impact: 'Neutral',
          score: 60,
          description: 'Adequate market positioning within sector.',
        },
      ],
      aiInsight: {
        summary: `${issuer.name} maintains a ${issuer.rating} rating with ${issuer.outlook.toLowerCase()} outlook. Current credit profile reflects industry position within ${issuer.industry} and macroeconomic conditions in ${issuer.country}.`,
        confidence: 0.72,
        generatedAt: new Date().toISOString(),
      },
    };
  }
});
