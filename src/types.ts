export type ProductId = 'box-100g' | 'box-500g' | 'box-1kg' | 'box-2kg';

export interface Product {
  id: ProductId;
  name: string;
  weightLabel: string;
  weightNote: string;
  priceEgp: number;
  originalPriceEgp: number | null;
  priceNote: string;
  description: string;
  servingInfo: string;
  packagingType: string;
  available: boolean;
  image: string;
  imageAlt: string;
}

export interface ProductEditableFields {
  id: ProductId;
  priceEgp: number;
  originalPriceEgp: number | null;
  priceNote: string;
  description: string;
  available: boolean;
}

export interface OfferConfig {
  enabled: boolean;
  headline: string;
  subtext: string;
  endsAt: string; // ISO 8601 timestamp
}

export interface CartItem {
  productId: ProductId;
  quantity: number;
}

export interface QualityStandard {
  id: string;
  index: string;
  title: string;
  description: string;
}

export type StaffRole = 'manager' | 'worker';

export interface StaffAccountPublic {
  id: string;
  name: string;
  role: StaffRole;
  createdAt: string;
}

export interface StorePublicResponse {
  products: ProductEditableFields[];
  offer: OfferConfig;
  updatedAt: string;
}

export interface AdminStatusResponse {
  needsSetup: boolean;
  envPasscodeEnabled: boolean;
  defaultManagerName: string;
}

export interface AdminSessionUser {
  id: string;
  name: string;
  role: StaffRole;
  isEnvAccount?: boolean;
}
