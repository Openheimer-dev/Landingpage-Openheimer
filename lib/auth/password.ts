const COMMON_PASSWORDS = new Set([
  'password', 'password123', '12345678', '123456789', 'qwerty123',
  'admin123', 'openpage', 'openheimer', 'changeme', 'iloveyou',
  'welcome1', 'master123', 'letmein123', 'senha123', 'mudar123'
]);

export type PasswordStrength = {
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  isNotCommon: boolean;
  score: number; // 0 to 4
  strengthLabel: 'Fraca' | 'Média' | 'Forte' | 'Excelente';
  isValid: boolean;
};

export function evaluatePassword(password: string): PasswordStrength {
  const clean = password || '';
  const hasMinLength = clean.length >= 12;
  const hasUppercase = /[A-Z]/.test(clean);
  const hasLowercase = /[a-z]/.test(clean);
  const hasNumber = /[0-9]/.test(clean);
  const hasSpecial = /[!@#$%^&*()_+\-=[\]{}|;:,.<>?]/.test(clean);
  const isNotCommon = !COMMON_PASSWORDS.has(clean.toLowerCase().trim()) && !/^(.)\1+$/.test(clean);

  const criteria = [hasMinLength, hasUppercase, hasLowercase, hasNumber, hasSpecial, isNotCommon];
  const passedCount = criteria.filter(Boolean).length;

  let score = 0;
  let strengthLabel: 'Fraca' | 'Média' | 'Forte' | 'Excelente' = 'Fraca';

  if (clean.length === 0) {
    score = 0;
    strengthLabel = 'Fraca';
  } else if (passedCount >= 6) {
    score = 4;
    strengthLabel = 'Excelente';
  } else if (passedCount >= 5) {
    score = 3;
    strengthLabel = 'Forte';
  } else if (passedCount >= 3) {
    score = 2;
    strengthLabel = 'Média';
  } else {
    score = 1;
    strengthLabel = 'Fraca';
  }

  const isValid = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecial && isNotCommon;

  return {
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecial,
    isNotCommon,
    score,
    strengthLabel,
    isValid,
  };
}
