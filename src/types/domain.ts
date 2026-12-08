export type TripRole = 'admin' | 'member';
export type TripStatus = 'planning' | 'active' | 'completed';
export type MembershipStatus = 'active' | 'left' | 'removed';
export type TransportMode = 'car' | 'bus' | 'train' | 'flight' | 'bike' | 'walking';
export type ExpenseCategory = 'stay' | 'food' | 'transport' | 'activities' | 'shopping' | 'other';
export type SplitType = 'equal' | 'exact';
export type PaymentStatus = 'paid' | 'pending';
export type SettlementStatus = 'pending' | 'marked_paid' | 'confirmed';

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Trip {
  id: string;
  name: string;
  description: string | null;
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  baseCurrency: string;
  coverImageUrl: string | null;
  adminId: string;
  inviteCode: string;
  status: TripStatus;
  budgetPaise: number | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TripMember {
  id: string;
  tripId: string;
  userId: string;
  role: TripRole;
  joinedAt: string;
  leftAt: string | null;
  status: MembershipStatus;
  profile?: Profile;
}
