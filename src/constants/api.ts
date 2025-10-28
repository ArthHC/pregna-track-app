/**
 * Configurações da API
 */

// URL base da API (alterar conforme ambiente)
export const API_CONFIG = {
  BASE_URL: __DEV__ ? 'http://192.168.137.1:3000' : 'https://your-production-api.com',
  TIMEOUT: 10000, // 10 segundos
};

/**
 * Chaves para armazenamento seguro
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  THEME: 'theme',
};

/**
 * Tempos de cache (em milissegundos)
 */
export const CACHE_TIME = {
  SHORT: 2 * 60 * 1000,      // 2 minutos
  MEDIUM: 5 * 60 * 1000,     // 5 minutos
  LONG: 10 * 60 * 1000,      // 10 minutos
  VERY_LONG: 30 * 60 * 1000, // 30 minutos
};

/**
 * Status de gravidez disponíveis
 */
export const PREGNANCY_STATUS = [
  'Em acompanhamento',
  'Pós-parto',
  'Pré-natal de risco',
  'Alta médica',
] as const;

/**
 * Cores padrão para pacientes
 */
export const PATIENT_COLORS = [
  '#FF6B6B', // Vermelho
  '#4ECDC4', // Turquesa
  '#45B7D1', // Azul
  '#96CEB4', // Verde
  '#FFEAA7', // Amarelo
  '#DDA15E', // Marrom
  '#BC6C25', // Marrom escuro
  '#9B59B6', // Roxo
  '#E91E63', // Rosa
  '#FF9800', // Laranja
] as const;

/**
 * Configurações padrão para assistência
 */
export const DEFAULT_ASSISTANCE = {
  DAYS_BEFORE_EDD: 30,
  DAYS_AFTER_EDD: 15,
};

/**
 * Validações
 */
export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 6,
  MAX_NAME_LENGTH: 45,
  MAX_SURNAME_LENGTH: 255,
  MAX_OBSERVATION_LENGTH: 1000,
  MAX_PHONE_LENGTH: 20,
  MAX_PARITY_LENGTH: 12,
  COLOR_LENGTH: 7, // #RRGGBB
};

/**
 * Mensagens de erro padrão
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Erro de conexão. Verifique sua internet.',
  TIMEOUT_ERROR: 'Tempo de espera excedido. Tente novamente.',
  UNKNOWN_ERROR: 'Erro desconhecido. Tente novamente.',
  UNAUTHORIZED: 'Sessão expirada. Faça login novamente.',
  NOT_FOUND: 'Recurso não encontrado.',
  SERVER_ERROR: 'Erro no servidor. Tente novamente mais tarde.',
};

/**
 * Endpoints da API
 */
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REFRESH: '/auth/refresh',
  ME: '/auth/me',
  PROFILE: '/auth/profile',
  CHANGE_PASSWORD: '/auth/change-password',
  
  // Doctors
  DOCTORS: '/doctors',
  DOCTOR_BY_ID: (id: number) => `/doctors/${id}`,
  
  // Patients
  PATIENTS: '/patients',
  PATIENT_BY_ID: (id: number) => `/patients/${id}`,
  PATIENTS_BY_DOCTOR: (doctorId: number) => `/patients?doctorId=${doctorId}`,
} as const;
