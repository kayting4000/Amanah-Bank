export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedApiResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total_count: number;
}

export interface User {
  user_id: string;
  email: string;
  phone_number: string;
  full_name: string;
  kyc_status: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  didit_session_id: string | null;
  kyc_updated_at: Date | null;
}

export interface Account {
  account_id: string;
  user_id: string;
  account_number: string;
  account_type: 'SAVINGS' | 'CHECKING';
  currency: string;
  balance: string;
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED';
}

export interface Transaction {
  transaction_id: string;
  reference_number: string;
  sender_account_id: string | null;
  receiver_account_id: string | null;
  transaction_type: 'DEPOSIT_PAYMONGO' | 'WITHDRAWAL' | 'P2P_TRANSFER';
  amount: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  external_gateway_id: string | null;
  description: string | null;
  created_at: Date;
  completed_at: Date | null;
}