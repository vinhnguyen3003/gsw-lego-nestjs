export function generatePassword(length = 16): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  const charsUppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*(){}|+-';
  const all = chars + charsUppercase + numbers + symbols;

  let retVal = '';
  retVal += chars.charAt(Math.floor(Math.random() * chars.length));
  retVal += charsUppercase.charAt(
    Math.floor(Math.random() * charsUppercase.length),
  );
  retVal += numbers.charAt(Math.floor(Math.random() * numbers.length));
  retVal += symbols.charAt(Math.floor(Math.random() * symbols.length));

  for (let i = 0; i < length - 4; ++i) {
    retVal += all.charAt(Math.floor(Math.random() * all.length));
  }
  return retVal;
}

export function isValidDate(value: string): boolean {
  if (typeof value !== 'string') return false;

  const date = new Date(value);
  if (isNaN(date.getTime())) return false;

  const isoDateStr = date.toISOString().split('T')[0];
  if (isoDateStr !== value) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date > today) return false;

  return true;
}
