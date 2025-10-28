import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import PatientsService, { CreatePatientData, UpdatePatientData } from '../services/patientsService';

/**
 * Hook para listar pacientes (todas ou filtradas por médico)
 */
export const usePatients = (doctorId?: number) => {
  return useQuery({
    queryKey: ['patients', doctorId],
    queryFn: () => doctorId 
      ? PatientsService.getPatientsByDoctor(doctorId)
      : PatientsService.getAllPatients(),
    staleTime: 2 * 60 * 1000, // 2 minutos
  });
};

/**
 * Hook para buscar paciente por ID
 */
export const usePatient = (id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['patient', id],
    queryFn: () => PatientsService.getPatientById(id),
    enabled: enabled && !!id,
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Hook para criar nova paciente
 */
export const useCreatePatient = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreatePatientData) => PatientsService.createPatient(data),
    onSuccess: (newPatient) => {
      // Invalida todas as queries de pacientes
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      
      // Também invalida o médico específico se necessário
      if (newPatient.doctorId) {
        queryClient.invalidateQueries({ queryKey: ['doctor', newPatient.doctorId] });
      }
    },
  });
};

/**
 * Hook para atualizar paciente
 */
export const useUpdatePatient = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePatientData }) => 
      PatientsService.updatePatient(id, data),
    onSuccess: (updatedPatient, { id }) => {
      // Invalida cache da paciente específica
      queryClient.invalidateQueries({ queryKey: ['patient', id] });
      
      // Invalida todas as listas de pacientes
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      
      // Invalida o médico se necessário
      if (updatedPatient.doctorId) {
        queryClient.invalidateQueries({ queryKey: ['doctor', updatedPatient.doctorId] });
      }
    },
  });
};

/**
 * Hook para deletar paciente
 */
export const useDeletePatient = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => PatientsService.deletePatient(id),
    onSuccess: () => {
      // Invalida todas as queries de pacientes
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
    },
  });
};

/**
 * Hook para buscar pacientes com filtros e ordenação
 * (utiliza cache do usePatients mas com transformações locais)
 */
export const usePatientsFiltered = (
  doctorId?: number,
  filters?: {
    searchQuery?: string;
    pregnancyStatus?: string;
    sortBy?: 'name' | 'EDD' | 'createdAt';
  }
) => {
  const { data: patients, ...rest } = usePatients(doctorId);

  // Memoriza os dados filtrados e ordenados para evitar re-renderizações desnecessárias
  const processedPatients = useMemo(() => {
    if (!patients) return undefined;

    // Aplica os filtros
    const filtered = patients.filter((patient) => {
      // Filtro de busca por nome/sobrenome
      if (filters?.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const fullName = `${patient.name} ${patient.surname || ''}`.toLowerCase();
        if (!fullName.includes(query)) return false;
      }

      // Filtro por status de gravidez
      if (filters?.pregnancyStatus && patient.pregnancyStatus !== filters.pregnancyStatus) {
        return false;
      }

      return true;
    });

    // Aplica ordenação (cria cópia para não mutar o array original)
    const sorted = [...filtered].sort((a, b) => {
      switch (filters?.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'EDD':
          return new Date(a.EDD).getTime() - new Date(b.EDD).getTime();
        default:
          return 0;
      }
    });

    return sorted;
  }, [patients, filters?.searchQuery, filters?.pregnancyStatus, filters?.sortBy]);

  return {
    data: processedPatients,
    ...rest,
  };
};
