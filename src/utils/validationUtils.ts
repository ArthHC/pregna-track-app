/**
 * Valida formato de email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valida senha (mínimo 6 caracteres)
 */
export const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};

/**
 * Valida número de telefone brasileiro
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  // Remove caracteres não numéricos
  const cleanPhone = phone.replace(/\D/g, '');
  // Aceita 10 ou 11 dígitos (com ou sem DDD)
  const phoneRegex = /^\d{10,11}$/;
  return phoneRegex.test(cleanPhone);
};

/**
 * Formata telefone para exibição
 */
export const formatPhoneNumber = (phone: string | null): string => {
  if (!phone) return '-';
  
  const cleanPhone = phone.replace(/\D/g, '');
  
  if (cleanPhone.length === 11) {
    // Formato: (99) 99999-9999
    return cleanPhone.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  } else if (cleanPhone.length === 10) {
    // Formato: (99) 9999-9999
    return cleanPhone.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
  }
  
  return phone;
};

/**
 * Valida cor hexadecimal
 */
export const isValidHexColor = (color: string): boolean => {
  const hexRegex = /^#[0-9A-F]{6}$/i;
  return hexRegex.test(color);
};

/**
 * Valida nome (mínimo 2 caracteres, apenas letras e espaços)
 */
export const isValidName = (name: string): boolean => {
  const nameRegex = /^[a-zA-ZÀ-ÿ\s]{2,}$/;
  return nameRegex.test(name.trim());
};

/**
 * Valida paridade (formato G0P0)
 */
export const isValidParity = (parity: string): boolean => {
  const parityRegex = /^G\d+P\d+$/i;
  return parityRegex.test(parity);
};

/**
 * Mensagens de erro de validação
 */
export const ValidationMessages = {
  REQUIRED: 'Este campo é obrigatório',
  INVALID_EMAIL: 'Email inválido',
  INVALID_PASSWORD: 'Senha deve ter no mínimo 6 caracteres',
  INVALID_PHONE: 'Telefone inválido',
  INVALID_NAME: 'Nome deve conter apenas letras',
  INVALID_COLOR: 'Cor deve estar no formato hexadecimal (#RRGGBB)',
  INVALID_PARITY: 'Paridade deve estar no formato G0P0',
  PASSWORD_MISMATCH: 'As senhas não coincidem',
  MIN_LENGTH: (min: number) => `Mínimo de ${min} caracteres`,
  MAX_LENGTH: (max: number) => `Máximo de ${max} caracteres`,
};

/**
 * Sanitiza entrada de texto removendo espaços extras
 */
export const sanitizeText = (text: string): string => {
  return text.trim().replace(/\s+/g, ' ');
};

/**
 * Valida data no formato ISO
 */
export const isValidISODate = (dateString: string): boolean => {
  const isoRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoRegex.test(dateString)) return false;
  
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

/**
 * Valida se a data não é futura
 */
export const isNotFutureDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date <= today;
};

/**
 * Valida número positivo
 */
export const isPositiveNumber = (value: number): boolean => {
  return !isNaN(value) && value >= 0;
};

/**
 * Regras de validação para React Hook Form
 */
export const formRules = {
  email: {
    required: ValidationMessages.REQUIRED,
    validate: (value: string) => isValidEmail(value) || ValidationMessages.INVALID_EMAIL,
  },
  password: {
    required: ValidationMessages.REQUIRED,
    validate: (value: string) => isValidPassword(value) || ValidationMessages.INVALID_PASSWORD,
  },
  name: {
    required: ValidationMessages.REQUIRED,
    validate: (value: string) => isValidName(value) || ValidationMessages.INVALID_NAME,
  },
  phone: {
    validate: (value: string) => {
      if (!value) return true; // Opcional
      return isValidPhoneNumber(value) || ValidationMessages.INVALID_PHONE;
    },
  },
  color: {
    validate: (value: string) => {
      if (!value) return true; // Opcional
      return isValidHexColor(value) || ValidationMessages.INVALID_COLOR;
    },
  },
  parity: {
    validate: (value: string) => {
      if (!value) return true; // Opcional
      return isValidParity(value) || ValidationMessages.INVALID_PARITY;
    },
  },
};
