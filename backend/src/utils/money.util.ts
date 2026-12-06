const AMOUNT_RE = /^\d+(\.\d{1,2})?$/;

/**
 * Parse a PHP amount string to integer centavos.
 * Uses string arithmetic — never IEEE-754 float drift.
 * "100.50" -> 10050n
 */
export function phpToCentavos(amountStr: string): bigint {
  if (!AMOUNT_RE.test(amountStr)) throw new Error(`Invalid amount format: "${amountStr}"`);
  const [pesos, cents = '00'] = amountStr.split('.');
  const paddedCents = cents.padEnd(2, '0').slice(0, 2);
  return BigInt(pesos) * 100n + BigInt(paddedCents);
}

/**
 * Convert centavos bigint to PHP decimal string.
 * 10050n -> "100.50"
 */
export function centavosToPhp(centavos: bigint): string {
  const abs  = centavos < 0n ? -centavos : centavos;
  const sign = centavos < 0n ? '-' : '';
  const str  = abs.toString().padStart(3, '0');
  return `${sign}${str.slice(0, -2)}.${str.slice(-2)}`;
}

/**
 * Convert a validated PHP string to integer centavos (number) for PayMongo.
 * PayMongo expects integer centavos as a JS number.
 */
export function phpStringToPayMongoCentavos(amountStr: string): number {
  return Number(phpToCentavos(amountStr));
}

/** Validate a PHP amount string (positive, up to 2 decimal places) */
export function isValidPhpAmount(amountStr: string): boolean {
  if (!AMOUNT_RE.test(amountStr)) return false;
  return phpToCentavos(amountStr) > 0n;
}

/** Format to PHP display string */
export function formatPhp(amountStr: string): string {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(
    parseFloat(amountStr),
  );
}
