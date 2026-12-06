import axios from '../api/client';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

export const DepositSchema = z.object({
  amount:      z.string(),
  description: z.string().max(255).optional(),
});

export const TransferSchema = z.object({
  receiver_account_number: z.string().length(12, 'Account number must be 12 digits'),
  amount:                  z.string(),
  description:             z.string().max(255).optional(),
});

export type DepositInput  = z.infer<typeof DepositSchema>;
export type TransferInput = z.infer<typeof TransferSchema>;

export async function createPayMongoDeposit(
  userId:      string,
  accountId:   string,
  userEmail:   string,
  userName:    string,
  userPhone:   string,
  input:       DepositInput,
): Promise<{
  transactionId:     string;
  referenceNumber:   string;
  checkoutUrl:       string;
  checkoutSessionId: string;
  amount:            string;
}> {
  const response = await axios.post(
    '/transactions/deposit/paymongo',
    { amount: input.amount, description: input.description }
  );
  return response.data;
}

export async function executeTransfer(
  senderUserId: string,
  input:        TransferInput,
): Promise<{
  transaction_id:    string;
  reference_number:  string;
  amount:            string;
  sender_new_balance: string;
  completed_at:      Date;
}> {
  const response = await axios.post(
    '/transactions/transfer',
    { ...input }
  );
  return response.data;
}

export async function getTransactionById(
  transactionId: string,
  accountId:     string,
): Promise<{
  transaction_id:      string;
  reference_number:    string;
  amount:              string;
  status:              string;
  sender_account_number?: string;
  receiver_account_number?: string;
}> {
  const response = await axios.get(`/transactions/${transactionId}`);
  return response.data;
}