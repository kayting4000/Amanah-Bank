import { formatPhp, isValidPhpAmount, phpToCentavos, centavosToPhp, phpStringToPayMongoCentavos } from '../utils/money.util';

describe('money.util.ts', () => {
  describe('phpToCentavos', () => {
    it('should convert "100.50" to 10050n', () => {
      expect(phpToCentavos('100.50')).toBe(10050n);
    });

    it('should convert "0.01" to 1n', () => {
      expect(phpToCentavos('0.01')).toBe(1n);
    });

    it('should convert "500" to 50000n', () => {
      expect(phpToCentavos('500')).toBe(50000n);
    });

    it('should throw on invalid format', () => {
      expect(() => phpToCentavos('abc')).toThrow('Invalid amount format');
    });
  });

  describe('isValidPhpAmount', () => {
    it('should validate "100.50"', () => {
      expect(isValidPhpAmount('100.50')).toBe(true);
    });

    it('should validate "0.01"', () => {
      expect(isValidPhpAmount('0.01')).toBe(true);
    });

    it('should reject negative amounts', () => {
      expect(isValidPhpAmount('-10')).toBe(false);
    });

    it('should reject more than 2 decimal places', () => {
      expect(isValidPhpAmount('100.555')).toBe(false);
    });
  });

  describe('phpStringToPayMongoCentavos', () => {
    it('should convert "100.50" to 10050', () => {
      expect(phpStringToPayMongoCentavos('100.50')).toBe(10050);
    });
  });

  describe('centavosToPhp', () => {
    it('should convert 10050n to "100.50"', () => {
      expect(centavosToPhp(10050n)).toBe('100.50');
    });

    it('should handle zero', () => {
      expect(centavosToPhp(0n)).toBe('0.00');
    });
  });

  describe('formatPhp', () => {
    it('should format to PHP currency', () => {
      expect(formatPhp('12500.00')).toBe('₱12,500.00');
    });
  });
});