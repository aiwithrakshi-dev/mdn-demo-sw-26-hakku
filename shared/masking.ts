/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

/**
 * Matches a 12-digit Aadhaar-like number with optional spaces or hyphens (e.g., 1234 5678 9012 or 123456789012).
 */
export const AADHAAR_REGEX = /\b([2-9]\d{3})[\s-]?(\d{4})[\s-]?(\d{4})\b/g;

/**
 * Masks any 12-digit Aadhaar sequence in text so only the last 4 digits remain.
 */
export function maskAadhaarInText(text: string): { masked: string; found: boolean } {
  let found = false;
  const masked = text.replace(AADHAAR_REGEX, (_match, _g1, _g2, g3) => {
    found = true;
    return `XXXX XXXX ${g3}`;
  });
  return { masked, found };
}

/**
 * Verifies no unmasked 12-digit Aadhaar sequence remains in text.
 */
export function containsUnmaskedAadhaar(text: string): boolean {
  AADHAAR_REGEX.lastIndex = 0;
  return AADHAAR_REGEX.test(text);
}
