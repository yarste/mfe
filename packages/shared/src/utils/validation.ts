/**
 * Validation Utility Helpers
 */

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  // Supports formats like +380..., 380..., 0... for Ukraine
  const phoneRegex = /^(\+?38)?0\d{9}$/;
  return phoneRegex.test(phone.replace(/[\s()-]/g, ''));
}

/**
 * Validates a 17-character VIN (Vehicle Identification Number)
 */
export function isValidVIN(vin: string): boolean {
  const cleanedVin = vin.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleanedVin.length !== 17) return false;

  // I, O, Q are not allowed in VINs
  if (/[IOQ]/.test(cleanedVin)) return false;

  // Checksum calculation (Transliteration weights/values)
  const weights = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  const transliterations: Record<string, number> = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
    J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
    S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
  };

  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const char = cleanedVin[i];
    const val = isNaN(Number(char)) ? transliterations[char] : Number(char);
    if (val === undefined) return false;
    sum += val * weights[i];
  }

  const checkDigit = sum % 11;
  const expectedCheckDigit = checkDigit === 10 ? 'X' : String(checkDigit);

  return cleanedVin[8] === expectedCheckDigit;
}
