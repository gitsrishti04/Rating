export type Role = 'ADMIN' | 'USER' | 'STORE_OWNER';

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: Role;
  createdAt: string;
  storeRating?: number | null;
  storeName?: string | null;
  ratingsSubmittedCount?: number;
  ownedStores?: Array<{
    id: string;
    name: string;
    email?: string;
    address: string;
  }>;
}

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  overallRating: number;
  totalRatings: number;
  userRating?: number | null;
  userComment?: string | null;
  userRatingId?: string | null;
  ownerId?: string | null;
  ownerName?: string;
  ownerEmail?: string | null;
  createdAt: string;
}

export interface StoreDetails extends Store {
  distribution: Record<number, number>;
  owner?: {
    id: string;
    name: string;
    email: string;
  } | null;
  ratings: Array<{
    id: string;
    rating: number;
    comment: string | null;
    userName: string;
    createdAt: string;
    updatedAt: string;
  }>;
}

export interface RatingRecord {
  id: string;
  rating: number;
  comment?: string | null;
  storeId: string;
  storeName: string;
  storeAddress: string;
  createdAt: string;
  updatedAt: string;
}

export interface OwnerDashboardData {
  hasStore: boolean;
  message?: string;
  store: {
    id: string;
    name: string;
    email: string;
    address: string;
  } | null;
  stats: {
    averageRating: number;
    totalRatings: number;
    distribution: Record<number, number>;
  };
  ratings: Array<{
    ratingId: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    updatedAt: string;
    userId: string;
    userName: string;
    userEmail: string;
    userAddress: string;
  }>;
  totalCount: number;
}

export interface AdminStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
  averageOverallRating: number;
  usersByRole: {
    ADMIN: number;
    USER: number;
    STORE_OWNER: number;
  };
  recentRatings: Array<{
    id: string;
    rating: number;
    comment?: string | null;
    createdAt: string;
    user: { id: string; name: string; email: string };
    store: { id: string; name: string };
  }>;
}
