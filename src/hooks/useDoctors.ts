import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import DoctorsService, { CreateDoctorData, UpdateDoctorData } from '../services/doctorsService';

/**
 * Hook para listar todos os médicos
 */
export const useDoctors = () => {
  return useQuery({
    queryKey: ['doctors'],
    queryFn: () => DoctorsService.getAllDoctors(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};

/**
 * Hook para buscar médico por ID
 */
export const useDoctor = (id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['doctor', id],
    queryFn: () => DoctorsService.getDoctorById(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Hook para criar novo médico
 */
export const useCreateDoctor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateDoctorData) => DoctorsService.createDoctor(data),
    onSuccess: () => {
      // Invalida lista de médicos para recarregar
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
    },
  });
};

/**
 * Hook para atualizar médico
 */
export const useUpdateDoctor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateDoctorData }) => 
      DoctorsService.updateDoctor(id, data),
    onSuccess: (_, { id }) => {
      // Invalida cache específico do médico e lista geral
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      queryClient.invalidateQueries({ queryKey: ['doctor', id] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
};

/**
 * Hook para deletar médico
 */
export const useDeleteDoctor = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => DoctorsService.deleteDoctor(id),
    onSuccess: () => {
      // Invalida lista de médicos
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
    },
  });
};
