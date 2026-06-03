import { Product } from './product';

export interface Recommendation {
  status: 'safe' | 'escalate';
  products?: Product[];
  escalationReason?: string;
  redFlags?: string[];
  safetyNotes?: string[];
  /**
   * Clinically suitable products that matched but are currently out of stock.
   * Shown so patients know an in-stock alternative was prioritized for them.
   */
  unavailableMatches?: Array<{ name: string; brand: string }>;
  disclaimer: string;
}
