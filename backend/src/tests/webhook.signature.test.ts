import crypto from 'crypto';
import { verifyPayMongoWebhookSignature, verifyDiditWebhookSignature } from '../utils/crypto.util';

describe('crypto.util.ts', () => {
  const testSecret = 'whsec_test_secret_1234567890abcdef';

  describe('verifyPayMongoWebhookSignature', () => {
    it('should verify valid PayMongo webhook signature', () => {
      const timestamp = Date.now().toString();
      const rawBody = Buffer.from(JSON.stringify({ test: 'data' }));
      const payload = `${timestamp}.${rawBody.toString('utf8')}`;
      const expected = crypto.createHmac('sha256', testSecret).update(payload).digest('hex');

      const signatureHeader = `t=${timestamp},te=${expected}`;
      const isValid = verifyPayMongoWebhookSignature(rawBody, signatureHeader, testSecret, false);
      expect(isValid).toBe(true);
    });

    it('should reject invalid PayMongo webhook signature', () => {
      const timestamp = Date.now().toString();
      const rawBody = Buffer.from(JSON.stringify({ test: 'data' }));
      const isValid = verifyPayMongoWebhookSignature(rawBody, 't=12345,te=fakesig', testSecret, false);
      expect(isValid).toBe(false);
    });

    it('should use live signature when isLiveMode is true', () => {
      const timestamp = Date.now().toString();
      const rawBody = Buffer.from(JSON.stringify({ test: 'data' }));
      const payload = `${timestamp}.${rawBody.toString('utf8')}`;
      const expected = crypto.createHmac('sha256', testSecret).update(payload).digest('hex');

      const signatureHeader = `t=${timestamp},li=${expected}`;
      const isValid = verifyPayMongoWebhookSignature(rawBody, signatureHeader, testSecret, true);
      expect(isValid).toBe(true);
    });
  });

  describe('verifyDiditWebhookSignature', () => {
    it('should verify valid Didit webhook signature', () => {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const rawBody = Buffer.from(JSON.stringify({ session_id: 'test', status: 'Approved' }));
      const payload = `${timestamp}.${rawBody.toString('utf8')}`;
      const expected = crypto.createHmac('sha256', testSecret).update(payload).digest('hex');

      const isValid = verifyDiditWebhookSignature(rawBody, expected, timestamp, testSecret);
      expect(isValid).toBe(true);
    });

    it('should reject old Didit webhook (>5 minutes)', () => {
      const oldTimestamp = String(Math.floor(Date.now() / 1000) - 301);
      const rawBody = Buffer.from(JSON.stringify({ session_id: 'test', status: 'Approved' }));
      const isValid = verifyDiditWebhookSignature(rawBody, oldTimestamp, oldTimestamp, testSecret);
      expect(isValid).toBe(false);
    });

    it('should reject Didit webhook with missing timestamp', () => {
      const isValid = verifyDiditWebhookSignature(Buffer.from(''), undefined, undefined, testSecret);
      expect(isValid).toBe(false);
    });
  });
});