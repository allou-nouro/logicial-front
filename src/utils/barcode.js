const EAN13_LENGTH = 13;
const UPC_A_LENGTH = 12;

export function normalizeBarcode(code) {
  if (!code) return '';
  return code.trim();
}

export function isValidBarcode(code) {
  if (!code) return false;
  const trimmed = code.trim();
  if (trimmed.length === EAN13_LENGTH && /^\d{13}$/.test(trimmed)) {
    return validateEan13CheckDigit(trimmed);
  }
  if (trimmed.length === UPC_A_LENGTH && /^\d{12}$/.test(trimmed)) {
    return true;
  }
  return trimmed.length >= 4 && trimmed.length <= 48;
}

function validateEan13CheckDigit(code) {
  if (!/^\d{13}$/.test(code)) return false;
  const digits = code.split('').map(Number);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += digits[i] * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return check === digits[12];
}

export function isDuplicateBarcode(barcode, products, excludeId) {
  const normalized = normalizeBarcode(barcode);
  if (!normalized) return null;
  return products.find(
    (p) => normalizeBarcode(p.barcode) === normalized && p.id !== excludeId
  );
}
