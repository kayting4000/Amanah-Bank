import axios from '../api/client';

export async function createVerificationSession(userId: string): Promise<{
  sessionId:       string;
  verificationUrl: string;
  status:          string;
}> {
  const response = await axios.post('/kyc/session', { userId });
  return response.data;
}

export async function getKycStatus(userId: string): Promise<{
  kyc_status:          string;
  kyc_updated_at:      Date | null;
}> {
  const response = await axios.get('/kyc/status');
  return response.data;
}