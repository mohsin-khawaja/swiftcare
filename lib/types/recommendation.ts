import { Product } from './product';

export interface Recommendation {
  status: 'safe' | 'escalate';
  products?: Product[];
  escalationReason?: string;
  redFlags?: string[];
  safetyNotes?: string[];
  disclaimer: string;
}
