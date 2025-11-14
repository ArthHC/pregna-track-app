import * as SecureStore from 'expo-secure-store';
import api from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    name: string;
    surname: string | null;
  };
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface RegisterData {
  name: string;
  surname?: string;
  email: string;
  password: string;
  dateOfBirth?: string;
}

export interface RegisterResponse {
  message: string;
  user: {
    id: number;
    email: string;
    name: string;
    surname: string | null;
  };
}

export interface DoctorProfile {
  id: number;
  name: string;
  surname: string | null;
  email: string;
  dateOfBirth: string | null;
  parity: string | null;
}

class AuthService {
  /**
   * Realiza login do médico e salva token
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    
    // Salvar token no armazenamento seguro
    await SecureStore.setItemAsync('authToken', response.data.access_token);
    
    return response.data;
  }

  /**
   * Registra um novo médico no sistema
   */
  async register(data: RegisterData): Promise<RegisterResponse> {
    console.log('Enviando para /doctors:', data);
    const response = await api.post<RegisterResponse>('/doctors', data);
    console.log('Resposta do servidor:', response.data);
    return response.data;
  }

  /**
   * Realiza logout removendo token
   */
  async logout(): Promise<void> {
    await SecureStore.deleteItemAsync('authToken');
  }

  /**
   * Obtém dados completos do médico logado
   */
  async getProfile(): Promise<DoctorProfile> {
    const response = await api.get<DoctorProfile>('/auth/me');
    return response.data;
  }

  /**
   * Altera senha do médico logado
   */
  async changePassword(data: ChangePasswordData): Promise<void> {
    await api.patch('/auth/change-password', data);
  }

  /**
   * Renova token JWT
   */
  async refreshToken(): Promise<LoginResponse> {
    const currentToken = await SecureStore.getItemAsync('authToken');
    if (!currentToken) throw new Error('No token found');
    
    const response = await api.post<LoginResponse>('/auth/refresh', {
      token: currentToken
    });
    
    await SecureStore.setItemAsync('authToken', response.data.access_token);
    return response.data;
  }

  /**
   * Verifica se usuário está autenticado
   */
  async isAuthenticated(): Promise<boolean> {
    const token = await SecureStore.getItemAsync('authToken');
    return !!token;
  }

  /**
   * Obtém token atual
   */
  async getToken(): Promise<string | null> {
    return await SecureStore.getItemAsync('authToken');
  }
}

export default new AuthService();
