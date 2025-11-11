import { LucideIcon } from 'lucide-react';

export interface Partner {
  name: string;
  specialization: string;
  strengths: string[];
}

export interface PartnershipConfig {
  partnerOne: Partner;
  partnerTwo: Partner;
  partnershipTitle: string;
  pageTitle: string;
}

export interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
}

export interface Service {
  title: string;
  desc: string;
  partner: string;
  icon: LucideIcon;
}

export interface Stat {
  value: string;
  label: string;
}

export interface AIIdea {
  title: string;
  description: string;
  outcomes: string[];
}

export type OrgType =
  | 'Small Business'
  | 'University / College'
  | 'City Government'
  | 'Workforce Development Board'
  | 'Non-Profit Organization';

export interface AIStrategistFormData {
  orgType: OrgType;
  challenge: string;
}

export interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}
