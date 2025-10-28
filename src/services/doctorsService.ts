import api from './api';

export interface Doctor {
  id: number;
  name: string;
  surname: string | null;
  email: string;
  dateOfBirth: string | null;
  parity: string | null;
}

export interface DoctorWithPatients extends Doctor {
  patients: {
    id: number;
    name: string;
    surname: string | null;
    EDD: string;
  }[];
}

export interface CreateDoctorData {
  name: string;
  email: string;
  password: string;
  surname?: string;
  dateOfBirth?: string;
  parity?: string;
}

export interface UpdateDoctorData {
  name?: string;
  email?: string;
  password?: string;
  surname?: string;
  dateOfBirth?: string;
  parity?: string;
}

class DoctorsService {
  /**
   * Lista todos os médicos cadastrados
   */
  async getAllDoctors(): Promise<Doctor[]> {
    const response = await api.get<Doctor[]>('/doctors');
    return response.data;
  }

  /**
   * Busca médico por ID (inclui pacientes)
   */
  async getDoctorById(id: number): Promise<DoctorWithPatients> {
    const response = await api.get<DoctorWithPatients>(`/doctors/${id}`);
    return response.data;
  }

  /**
   * Cria novo médico
   */
  async createDoctor(data: CreateDoctorData): Promise<Doctor> {
    const response = await api.post<Doctor>('/doctors', data);
    return response.data;
  }

  /**
   * Atualiza dados de médico
   */
  async updateDoctor(id: number, data: UpdateDoctorData): Promise<Doctor> {
    const response = await api.patch<Doctor>(`/doctors/${id}`, data);
    return response.data;
  }

  /**
   * Remove médico do sistema
   */
  async deleteDoctor(id: number): Promise<void> {
    await api.delete(`/doctors/${id}`);
  }
}

export default new DoctorsService();
