/**
 * Converts an integer paise amount (as returned by the API) into a
 * formatted Indian-locale rupee string, e.g. 118000 -> "₹1,180".
 */
export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rupees);
}
