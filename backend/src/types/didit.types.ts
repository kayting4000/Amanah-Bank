// Didit KYC API types

export interface DidItSessionRequest {
  workflow_id:  string;
  vendor_data:  string; // user_id
  callback:     string;
}

export interface DidItSessionResponse {
  session_id:        string;
  verification_url:  string;
  status:            string;
  created_at:        string;
}

export interface DidItWebhookPayload {
  session_id:  string;
  vendor_data: string; // user_id
  status:      'Approved' | 'Declined' | 'Rejected' | 'Expired' | 'Pending';
  event_type:  string;
  created_at:  string;
}
