import { Issuer, IssuerDetail } from './issuer.model';

/** API response DTOs — decoupled from domain models */

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface IssuersResponseDto {
  issuers: Issuer[];
  total: number;
}

export interface IssuerDetailResponseDto extends IssuerDetail {}

export interface FeedbackRequestDto {
  issuerId: string;
  analystId: string;
  step1: {
    analystName: string;
    analystEmail: string;
    role: string;
    organization?: string;
  };
  step2: {
    ratingAccuracy: number;
    driverRelevance: number;
    aiInsightQuality: number;
    timeliness: number;
  };
  step3: {
    agreeingDrivers: string[];
    disagreeingDrivers: string[];
    additionalFactors?: string;
    generalComments?: string;
  };
  submittedAt: string;
}

export interface FeedbackResponseDto {
  id: string;
  status: 'accepted' | 'rejected';
  message: string;
}

export interface ValidationErrorResponseDto {
  status: 400;
  code: 'VALIDATION_ERROR';
  message: string;
  details: Record<string, string[]>;
}

export interface AuthRequestDto {
  username: string;
  password: string;
}

export interface AuthResponseDto {
  accessToken: string;
  expiresIn: number;
}
