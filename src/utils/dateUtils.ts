import { differenceInDays, differenceInWeeks, format, isValid, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Formata data para exibição (dd/MM/yyyy)
 */
export const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '-';
  
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return '-';
    
    return format(date, 'dd/MM/yyyy', { locale: ptBR });
  } catch {
    return '-';
  }
};

/**
 * Formata data e hora para exibição (dd/MM/yyyy HH:mm)
 */
export const formatDateTime = (dateString: string | null | undefined): string => {
  if (!dateString) return '-';
  
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return '-';
    
    return format(date, 'dd/MM/yyyy HH:mm', { locale: ptBR });
  } catch {
    return '-';
  }
};

/**
 * Formata data para envio à API (yyyy-MM-dd)
 */
export const formatDateForAPI = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};

/**
 * Calcula semanas até a data provável do parto (EDD)
 */
export const calculateWeeksToEDD = (eddString: string): number => {
  try {
    const edd = parseISO(eddString);
    const today = new Date();
    return differenceInWeeks(edd, today);
  } catch {
    return 0;
  }
};

/**
 * Calcula dias até a data provável do parto (EDD)
 */
export const calculateDaysToEDD = (eddString: string): number => {
  try {
    const edd = parseISO(eddString);
    const today = new Date();
    return differenceInDays(edd, today);
  } catch {
    return 0;
  }
};

/**
 * Verifica se a data está no período de assistência
 */
export const isInAssistancePeriod = (
  edd: string,
  daysBefore: number,
  daysAfter: number
): boolean => {
  try {
    const eddDate = parseISO(edd);
    const today = new Date();
    const daysToEDD = differenceInDays(eddDate, today);
    
    // Está no período se:
    // - Faltam menos que daysBefore dias para o EDD
    // - OU passou menos que daysAfter dias do EDD
    return daysToEDD <= daysBefore && daysToEDD >= -daysAfter;
  } catch {
    return false;
  }
};

/**
 * Calcula idade gestacional em semanas e dias
 */
export const calculateGestationalAge = (edd: string): { weeks: number; days: number; totalDays: number } => {
  try {
    const eddDate = parseISO(edd);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const normalizedEDD = new Date(eddDate);
    normalizedEDD.setHours(0, 0, 0, 0);
    
    const totalGestationDays = 280;
    const daysToEDD = differenceInDays(normalizedEDD, today);
    
    const gestationalDays = Math.max(0, totalGestationDays - daysToEDD);
    
    // Calcula semanas e dias restantes
    const weeks = Math.floor(gestationalDays / 7);
    const days = gestationalDays % 7;
    
    return {
      weeks: Math.max(0, weeks),
      days: Math.max(0, days),
      totalDays: Math.max(0, gestationalDays)
    };
  } catch {
    return { weeks: 0, days: 0, totalDays: 0 };
  }
};

/**
 * Formata idade gestacional (ex: "28 semanas e 3 dias")
 */
export const formatGestationalAge = (edd: string): string => {
  const gestationalAge = calculateGestationalAge(edd);
  const { weeks, days } = gestationalAge;
  
  if (weeks === 0 && days === 0) {
    return '0 semanas';
  }
  
  let result = '';
  
  if (weeks > 0) {
    result += `${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`;
  }
  
  if (days > 0) {
    if (weeks > 0) {
      result += ' e ';
    }
    result += `${days} ${days === 1 ? 'dia' : 'dias'}`;
  }
  
  return result;
};

/**
 * Retorna apenas o número de semanas completas da idade gestacional
 * (função de compatibilidade para casos que precisam apenas do número)
 */
export const getGestationalWeeks = (edd: string): number => {
  const gestationalAge = calculateGestationalAge(edd);
  return gestationalAge.weeks;
};

/**
 * Calcula idade em anos a partir da data de nascimento
 */
export const calculateAge = (dateOfBirth: string | null): number | null => {
  if (!dateOfBirth) return null;
  
  try {
    const birthDate = parseISO(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  } catch {
    return null;
  }
};

/**
 * Verifica se a data de nascimento do bebê já passou
 */
export const hasBabyBorn = (babyBirthDate: string | null): boolean => {
  if (!babyBirthDate) return false;
  
  try {
    const birthDate = parseISO(babyBirthDate);
    const today = new Date();
    return birthDate <= today;
  } catch {
    return false;
  }
};

/**
 * Retorna cor baseada na proximidade do EDD
 */
export const getEDDStatusColor = (edd: string, daysBefore: number, daysAfter: number): string => {
  const daysToEDD = calculateDaysToEDD(edd);
  
  if (daysToEDD < 0 && Math.abs(daysToEDD) <= daysAfter) {
    return '#f44336'; // Vermelho - pós-parto
  } else if (daysToEDD >= 0 && daysToEDD <= daysBefore) {
    return '#ff9800'; // Laranja - período de assistência
  } else if (daysToEDD > daysBefore) {
    return '#4caf50'; // Verde - longe do parto
  } else {
    return '#9e9e9e'; // Cinza - fora do período
  }
};

/**
 * Retorna mensagem de status baseada no EDD
 */
export const getEDDStatusMessage = (edd: string): string => {
  const daysToEDD = calculateDaysToEDD(edd);
  
  if (daysToEDD < 0) {
    const daysOverdue = Math.abs(daysToEDD);
    return `${daysOverdue} ${daysOverdue === 1 ? 'dia' : 'dias'} após EDD`;
  } else if (daysToEDD === 0) {
    return 'EDD hoje!';
  } else if (daysToEDD <= 7) {
    return `${daysToEDD} ${daysToEDD === 1 ? 'dia' : 'dias'} para EDD`;
  } else {
    const weeks = Math.floor(daysToEDD / 7);
    return `${weeks} ${weeks === 1 ? 'semana' : 'semanas'} para EDD`;
  }
};

/**
 * Verifica se o acompanhamento deve ser automaticamente concluído
 * baseado no fim do período pós-parto (agora suporta valores negativos)
 */
export const shouldAutoCompleteFollow = (edd: string, assistanceDaysAfterEDD: number): boolean => {
  try {
    const eddDate = parseISO(edd);
    if (!isValid(eddDate)) return false;
    
    const today = new Date();
    const endOfPostpartum = new Date(eddDate);
    // Para valores negativos, o "fim do pós-parto" seria antes da DPP
    endOfPostpartum.setDate(endOfPostpartum.getDate() + assistanceDaysAfterEDD);
    
    return today > endOfPostpartum;
  } catch {
    return false;
  }
};

/**
 * Calcula quantos dias faltam para o fim do período pós-parto
 * (agora suporta valores negativos para partos prematuros)
 */
export const getDaysToPostpartumEnd = (edd: string, assistanceDaysAfterEDD: number): number => {
  try {
    const eddDate = parseISO(edd);
    if (!isValid(eddDate)) return 0;
    
    const today = new Date();
    const endOfPostpartum = new Date(eddDate);
    // Para valores negativos, calcula corretamente o fim do período
    endOfPostpartum.setDate(endOfPostpartum.getDate() + assistanceDaysAfterEDD);
    
    return differenceInDays(endOfPostpartum, today);
  } catch {
    return 0;
  }
};

/**
 * Verifica se o paciente está atualmente no período pós-parto ativo
 * (parto já aconteceu, mas ainda dentro do período de assistência)
 * Agora suporta valores negativos para casos de partos prematuros
 */
export const isInActivePostpartum = (edd: string, assistanceDaysAfterEDD: number, pregnancyStatus?: string): boolean => {
  try {
    const daysToEDD = calculateDaysToEDD(edd);
    
    // Para valores negativos de assistanceDaysAfterEDD, o cálculo muda
    let isWithinPostpartumCare: boolean;
    
    if (assistanceDaysAfterEDD >= 0) {
      // Lógica normal: após a DPP
      const daysSinceBirth = Math.abs(daysToEDD);
      const hasBirthDatePassed = daysToEDD < 0; // DPP já passou
      isWithinPostpartumCare = hasBirthDatePassed && daysSinceBirth <= assistanceDaysAfterEDD;
    } else {
      // Valor negativo: assistência termina antes da DPP
      const targetEndDate = Math.abs(assistanceDaysAfterEDD);
      isWithinPostpartumCare = daysToEDD >= targetEndDate; // Ainda não chegou no fim
    }
    
    const isNotCompleted = pregnancyStatus !== 'Concluído'; // Não foi marcado como concluído
    
    return isWithinPostpartumCare && isNotCompleted;
  } catch {
    return false;
  }
};
