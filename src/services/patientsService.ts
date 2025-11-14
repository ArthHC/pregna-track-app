import api from './api';

export interface Patient {
  id: number;
  name: string;
  babyName?: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  color: string | null;
  EDD: string;
  assistanceDaysBeforeEDD: number;
  assistanceDaysAfterEDD: number;
  babyBirthDate: string | null;
  pregnancyStatus: string;
  parity: string | null;
  observation: string | null;
  doctorId: number;
  doctor: {
    id: number;
    name: string;
    surname?: string;
    email?: string;
  };
}

export interface CreatePatientData {
  name: string;
  babyName?: string;
  dateOfBirth?: string;
  phoneNumber?: string;
  color?: string;
  EDD: string;
  assistanceDaysBeforeEDD: number;
  assistanceDaysAfterEDD: number;
  babyBirthDate?: string;
  pregnancyStatus: string;
  parity?: string;
  observation?: string;
  doctorId: number;
}

export interface UpdatePatientData {
  name?: string;
  babyName?: string;
  dateOfBirth?: string;
  phoneNumber?: string;
  color?: string;
  EDD?: string;
  assistanceDaysBeforeEDD?: number;
  assistanceDaysAfterEDD?: number;
  babyBirthDate?: string;
  pregnancyStatus?: string;
  parity?: string;
  observation?: string;
  doctorId?: number;
}

class PatientsService {
  /**
   * Lista todas as pacientes
   */
  async getAllPatients(): Promise<Patient[]> {
    const response = await api.get<Patient[]>('/patients');
    return response.data;
  }

  /**
   * Lista pacientes de um médico específico
   */
  async getPatientsByDoctor(doctorId: number): Promise<Patient[]> {
    const response = await api.get<Patient[]>(`/patients?doctorId=${doctorId}`);
    return response.data;
  }

  /**
   * Busca paciente por ID
   */
  async getPatientById(id: number): Promise<Patient> {
    const response = await api.get<Patient>(`/patients/${id}`);
    return response.data;
  }

  /**
   * Cria nova paciente
   */
  async createPatient(data: CreatePatientData): Promise<Patient> {
    const response = await api.post<Patient>('/patients', data);
    return response.data;
  }

  /**
   * Atualiza dados de paciente
   */
  async updatePatient(id: number, data: UpdatePatientData): Promise<Patient> {
    const response = await api.patch<Patient>(`/patients/${id}`, data);
    return response.data;
  }

  /**
   * Remove paciente do sistema
   */
  async deletePatient(id: number): Promise<void> {
    await api.delete(`/patients/${id}`);
  }
}

export default new PatientsService();
