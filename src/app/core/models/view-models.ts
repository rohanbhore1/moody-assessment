import { Issuer, IssuerDetail, Outlook } from './issuer.model';

/** View Models — presentation layer concerns only */

export interface IssuerViewModel extends Issuer {
  outlookSeverity: 'success' | 'warn' | 'danger' | 'info';
  ratingBadgeClass: string;
  formattedLastUpdated: string;
}

export interface IssuerDetailViewModel extends IssuerDetail {
  breadcrumbs: BreadcrumbItem[];
}

export interface BreadcrumbItem {
  label: string;
  routerLink?: string[];
  icon?: string;
}

export interface DashboardFilters {
  searchTerm: string;
  sortColumn: keyof Issuer | null;
  sortDirection: 'asc' | 'desc';
}

export interface FeedbackFormState {
  issuerId: string;
  currentStep: number;
  step1: Step1Data | null;
  step2: Step2Data | null;
  step3: Step3Data | null;
}

export interface Step1Data {
  analystName: string;
  analystEmail: string;
  role: string;
  organization: string;
}

export interface Step2Data {
  ratingAccuracy: number;
  driverRelevance: number;
  aiInsightQuality: number;
  timeliness: number;
}

export interface Step3Data {
  agreeingDrivers: string[];
  disagreeingDrivers: string[];
  additionalFactors: string;
  generalComments: string;
}

export function outlookToSeverity(outlook: Outlook): 'success' | 'warn' | 'danger' | 'info' {
  const map: Record<Outlook, 'success' | 'warn' | 'danger' | 'info'> = {
    Positive: 'success',
    Stable: 'info',
    Negative: 'danger',
  };
  return map[outlook];
}

export function toIssuerViewModel(issuer: Issuer): IssuerViewModel {
  return {
    ...issuer,
    outlookSeverity: outlookToSeverity(issuer.outlook),
    ratingBadgeClass: `rating-${issuer.rating.charAt(0).toLowerCase()}`,
    formattedLastUpdated: new Date(issuer.lastUpdated).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
  };
}
