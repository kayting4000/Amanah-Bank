// Domain types matching the Azure SQL schema exactly

export interface User {
  user_id:            string;
  email:              string;
  phone_number:       string;
  full_name:          string;
  kyc_status:         'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  didit_session_id:   string | null;
  kyc_updated_at:     Date | null;
  refresh_token_hash: string | null;
  created_at:         Date;
  updated_at:         Date;
}

export interface Account {
  account_id:     string;
  user_id:        string;
  account_number: string;
  account_type:   'SAVINGS' | 'CHECKING';
  currency:       string;
  balance:        string; // DECIMAL returned as string to preserve precision
  status:         'ACTIVE' | 'FROZEN' | 'CLOSED';
  created_at:     Date;
  updated_at:     Date;
}

export interface Transaction {
  transaction_id:      string;
  reference_number:    string;
  sender_account_id:   string | null;
  receiver_account_id: string | null;
  transaction_type:    'DEPOSIT_PAYMONGO' | 'WITHDRAWAL' | 'P2P_TRANSFER';
  amount:              string;
  fee:                 string;
  status:              'PENDING' | 'COMPLETED' | 'FAILED';
  external_gateway_id: string | null;
  description:         string | null;
  created_at:          Date;
  completed_at:        Date | null;
  // Joined fields from vw_AccountStatement
  sender_account_number?:   string;
  sender_name?:             string;
  receiver_account_number?: string;
  receiver_name?:           string;
}

export interface LedgerEntry {
  entry_id:        number;
  transaction_id:  string;
  account_id:      string;
  entry_type:      'DEBIT' | 'CREDIT';
  amount:          string;
  running_balance: string;
  created_at:      Date;
}

export interface JwtPayload {
  sub:        string; // user_id
  account_id: string;
  email:      string;
  kyc_status: User['kyc_status'];
  type:       'access' | 'refresh';
  iat?:       number;
  exp?:       number;
}

export interface PaginatedResult<T> {
  data:        T[];
  page:        number;
  limit:       number;
  total_count: number;
}
