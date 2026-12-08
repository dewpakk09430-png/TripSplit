import type {
  ExpenseCategory,
  MembershipStatus,
  PaymentStatus,
  SettlementStatus,
  SplitType,
  TransportMode,
  TripRole,
  TripStatus,
} from './domain';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          full_name?: string;
          email?: string;
          avatar_url?: string | null;
        };
      };
      trips: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          origin: string;
          destination: string;
          start_date: string;
          end_date: string;
          base_currency: string;
          cover_image_url: string | null;
          admin_id: string;
          invite_code: string;
          status: TripStatus;
          budget_paise: number | null;
          is_demo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          origin: string;
          destination: string;
          start_date: string;
          end_date: string;
          base_currency?: string;
          cover_image_url?: string | null;
          admin_id: string;
          invite_code: string;
          status?: TripStatus;
          budget_paise?: number | null;
          is_demo?: boolean;
        };
        Update: {
          name?: string;
          description?: string | null;
          origin?: string;
          destination?: string;
          start_date?: string;
          end_date?: string;
          base_currency?: string;
          cover_image_url?: string | null;
          status?: TripStatus;
          budget_paise?: number | null;
          updated_at?: string;
        };
      };
      trip_members: {
        Row: {
          id: string;
          trip_id: string;
          user_id: string;
          role: TripRole;
          joined_at: string;
          left_at: string | null;
          status: MembershipStatus;
        };
        Insert: {
          id?: string;
          trip_id: string;
          user_id: string;
          role?: TripRole;
          joined_at?: string;
          left_at?: string | null;
          status?: MembershipStatus;
        };
        Update: {
          role?: TripRole;
          left_at?: string | null;
          status?: MembershipStatus;
        };
      };
      stops: {
        Row: {
          id: string;
          trip_id: string;
          name: string;
          address: string | null;
          latitude: number | null;
          longitude: number | null;
          arrival_time: string | null;
          departure_time: string | null;
          duration_minutes: number | null;
          notes: string | null;
          position: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          name: string;
          address?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          arrival_time?: string | null;
          departure_time?: string | null;
          duration_minutes?: number | null;
          notes?: string | null;
          position: number;
        };
        Update: {
          name?: string;
          address?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          arrival_time?: string | null;
          departure_time?: string | null;
          duration_minutes?: number | null;
          notes?: string | null;
          position?: number;
          updated_at?: string;
        };
      };
      route_segments: {
        Row: {
          id: string;
          trip_id: string;
          from_stop_id: string;
          to_stop_id: string;
          transport_mode: TransportMode;
          distance_km: number | null;
          estimated_duration_minutes: number | null;
          notes: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          from_stop_id: string;
          to_stop_id: string;
          transport_mode?: TransportMode;
          distance_km?: number | null;
          estimated_duration_minutes?: number | null;
          notes?: string | null;
        };
        Update: {
          from_stop_id?: string;
          to_stop_id?: string;
          transport_mode?: TransportMode;
          distance_km?: number | null;
          estimated_duration_minutes?: number | null;
          notes?: string | null;
          updated_at?: string;
        };
      };
      expenses: {
        Row: {
          id: string;
          trip_id: string;
          title: string;
          amount_paise: number;
          category: ExpenseCategory;
          expense_time: string;
          paid_by: string;
          split_type: SplitType;
          is_fixed: boolean;
          payment_status: PaymentStatus;
          receipt_url: string | null;
          notes: string | null;
          version: number;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          title: string;
          amount_paise: number;
          category: ExpenseCategory;
          expense_time: string;
          paid_by: string;
          split_type: SplitType;
          is_fixed?: boolean;
          payment_status?: PaymentStatus;
          receipt_url?: string | null;
          notes?: string | null;
          version?: number;
          created_by: string;
        };
        Update: {
          title?: string;
          amount_paise?: number;
          category?: ExpenseCategory;
          expense_time?: string;
          paid_by?: string;
          split_type?: SplitType;
          is_fixed?: boolean;
          payment_status?: PaymentStatus;
          receipt_url?: string | null;
          notes?: string | null;
          version?: number;
          updated_at?: string;
        };
      };
      expense_splits: {
        Row: {
          id: string;
          expense_id: string;
          user_id: string;
          share_paise: number;
        };
        Insert: {
          id?: string;
          expense_id: string;
          user_id: string;
          share_paise: number;
        };
        Update: {
          share_paise?: number;
        };
      };
      settlements: {
        Row: {
          id: string;
          trip_id: string;
          from_user_id: string;
          to_user_id: string;
          amount_paise: number;
          status: SettlementStatus;
          marked_paid_at: string | null;
          confirmed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          from_user_id: string;
          to_user_id: string;
          amount_paise: number;
          status?: SettlementStatus;
        };
        Update: {
          status?: SettlementStatus;
          marked_paid_at?: string | null;
          confirmed_at?: string | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          trip_id: string | null;
          title: string;
          message: string;
          type: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          trip_id?: string | null;
          title: string;
          message: string;
          type?: string;
          is_read?: boolean;
        };
        Update: {
          is_read?: boolean;
        };
      };
    };
  };
}
