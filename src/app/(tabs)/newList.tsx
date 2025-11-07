import InputText from "@/src/components/input";
import { useThemeColors } from "@/src/hooks/use-color-scheme";
import { Feather, SimpleLineIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ListItem from "../../components/listItem";
import { PatientModal } from "../../components/PatientModal";
import { ThemedText, ThemedView } from "../../components/themed-components";
import { useProfile } from "../../hooks/useAuth";
import { useAutoCompletePatients, useCreatePatient, useDeletePatient, usePatientsFiltered, useUpdatePatient } from "../../hooks/usePatients";
import type { Patient } from "../../services/patientsService";
import { formatDate, formatGestationalAge } from "../../utils/dateUtils";

/**
 * EXEMPLO COMPLETO DE TELA DE LISTAGEM DE PACIENTES
 *
 * Demonstra:
 * - Uso do hook usePatients com filtros
 * - Busca e filtragem
 * - Pull to refresh
 * - Loading states
 * - Empty state
 * - Cards customizados
 * - FAB para adicionar
 */
export default function PatientsListExample() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const colors = useThemeColors();
  
  // Estados do modal
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  // Debounce para a busca - só atualiza após 500ms sem digitar
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: profile } = useProfile();
  const {
    data: patients,
    isLoading,
    refetch,
  } = usePatientsFiltered(profile?.id, {
    searchQuery: debouncedSearchQuery, // Usa a versão debounced
    pregnancyStatus: statusFilter,
    sortBy: "EDD",
  });

  // Mutations para CRUD de pacientes
  const createPatientMutation = useCreatePatient();
  const updatePatientMutation = useUpdatePatient();
  const deletePatientMutation = useDeletePatient();
  const autoCompleteMutation = useAutoCompletePatients(profile?.id);

  // Auto-completar pacientes cujo pós-parto expirou
  useEffect(() => {
    if (profile?.id && !autoCompleteMutation.isPending && patients && patients.length > 0) {
      // Executa verificação após um pequeno delay para não impactar o carregamento inicial
      const timer = setTimeout(() => {
        console.log("🔄 Executando verificação automática de conclusão de acompanhamentos...");
        autoCompleteMutation.mutate();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [profile?.id, patients?.length]); // Executa quando o perfil carrega ou quando a lista de pacientes muda

  // Notificar quando pacientes são auto-concluídos
  useEffect(() => {
    if (autoCompleteMutation.isSuccess && autoCompleteMutation.data?.completedCount > 0) {
      const { completedCount, completedPatients } = autoCompleteMutation.data;
      
      Alert.alert(
        "Acompanhamentos Concluídos",
        `${completedCount} paciente(s) foram automaticamente marcadas como concluídas pois o período pós-parto terminou:\n\n${completedPatients.join(', ')}`,
        [
          {
            text: "OK",
            onPress: () => autoCompleteMutation.reset() // Reset para não mostrar o alert novamente
          }
        ]
      );
    }
  }, [autoCompleteMutation.isSuccess, autoCompleteMutation.data]);

  // Funções do modal
  const handleCreatePatient = () => {
    setSelectedPatient(null);
    setModalMode('create');
    setModalVisible(true);
  };

  const handleEditPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setModalMode('edit');
    setModalVisible(true);
  };

  const handleDeletePatient = (patient: Patient) => {
    const patientName = `${patient.name} ${patient.surname || ""}`.trim();
    
    Alert.alert(
      "Confirmar Exclusão",
      `Tem certeza que deseja excluir a paciente "${patientName}"?\n\nEsta ação não pode ser desfeita.`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deletePatientMutation.mutateAsync(patient.id);
              Alert.alert(
                "Sucesso",
                `A paciente "${patientName}" foi excluída com sucesso.`
              );
            } catch (error) {
              console.error('Erro ao excluir paciente:', error);
              Alert.alert(
                "Erro",
                "Não foi possível excluir a paciente. Tente novamente."
              );
            }
          }
        }
      ]
    );
  };

  const handleSavePatient = async (patientData: any) => {
    try {
      if (!profile?.id) {
        console.error("Erro: ID do médico não encontrado");
        return;
      }

      // Mapear os campos do modal para o formato do backend
      const pregnancyStatus = patientData.status === 'completed' ? 'Concluído' : 'Em acompanhamento';
      
      const mappedData = {
        name: patientData.name,
        surname: patientData.surname || null,
        dateOfBirth: patientData.birthDate || null,
        phoneNumber: patientData.phone || null,
        color: patientData.color || "#e91e63",
        EDD: patientData.EDD,
        assistanceDaysBeforeEDD: patientData.assistanceDaysBeforeEDD || 15,
        assistanceDaysAfterEDD: patientData.assistanceDaysAfterEDD || 42,
        pregnancyStatus: pregnancyStatus,
        parity: patientData.parity || null,
        observation: patientData.observations || null,
        doctorId: profile.id,
      };

      if (modalMode === 'create') {
        await createPatientMutation.mutateAsync(mappedData);
      } else if (selectedPatient?.id) {
        await updatePatientMutation.mutateAsync({
          id: selectedPatient.id,
          data: mappedData,
        });
      }
      
      setModalVisible(false);
      // Não precisa chamar refetch() pois as mutations invalidam o cache automaticamente
    } catch (error) {
      console.error('Erro ao salvar paciente:', error);
      Alert.alert(
        "Erro",
        "Não foi possível salvar os dados da paciente. Tente novamente.",
        [{ text: "OK" }]
      );
    }
  };

  const renderPatientCard = useCallback(({ item }: { item: Patient }) => {
    const fullName = `${item.name} ${item.surname || ""}`.trim();

    return (
      <ThemedView style={styles.cardContainer}>
        <ListItem
          patientId={item.id}
          name={fullName}
          color={item.color || "#e91e63"}
          dpp={formatDate(item.EDD)}
          ig={formatGestationalAge(item.EDD)}
          gpa={item.parity || undefined}
          assistancePeriod={`${item.assistanceDaysBeforeEDD}d antes - ${item.assistanceDaysAfterEDD}d depois`}
          status={item.pregnancyStatus}
          onPress={() => handleEditPatient(item)}
          onDelete={() => handleDeletePatient(item)}
        />
      </ThemedView>
    );
  }, []);

  const renderEmptyState = useCallback(
    () => (
      <ThemedView style={styles.emptyState}>
        <ThemedText style={styles.emptyStateText}>
          Nenhuma paciente encontrada
        </ThemedText>
        {searchQuery && (
          <ThemedText style={styles.emptyStateSubtext}>
            Tente uma busca diferente
          </ThemedText>
        )}
      </ThemedView>
    ),
    [searchQuery]
  );

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  if (isLoading && !patients) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#e91e63" />
        <ThemedText style={styles.loadingText}>
          Carregando pacientes...
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ThemedView style={styles.container}>
        {/* Header fixo fora do FlatList */}
        <ThemedView style={styles.header}>
          <ThemedView style={styles.headerTop}>
            <ThemedText style={styles.headerTitle}>Lista de Pacientes</ThemedText>
            <TouchableOpacity
              onPress={() => autoCompleteMutation.mutate()}
              disabled={autoCompleteMutation.isPending}
              style={styles.syncButton}
            >
              <Feather 
                name="refresh-cw" 
                size={20} 
                color={autoCompleteMutation.isPending ? "#ccc" : colors.primary} 
              />
            </TouchableOpacity>
          </ThemedView>
          <ThemedView style={styles.searchWrapper}>
            <SimpleLineIcons
              name="magnifier"
              size={20}
              color={colors.text}
              style={styles.searchIcon}
            />
            <InputText
              style={styles.searchInput}
              placeholder="Buscar pacientes..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity
                onPress={handleClearSearch}
                style={styles.clearButton}
              >
                <ThemedText style={styles.clearButtonText}>✕</ThemedText>
              </TouchableOpacity>
            ) : null}
          </ThemedView>

          {/* Filtros de Status */}
          <ThemedView style={styles.filtersContainer}>
            <ThemedText style={styles.filtersLabel}>
              Filtrar por status:
            </ThemedText>
            <ThemedView style={styles.filterButtons}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterButtons}>
                <TouchableOpacity
                  style={[
                    styles.filterButton,
                    { backgroundColor: colors.backgroundItems },
                    !statusFilter && styles.filterButtonActive,
                  ]}
                  onPress={() => setStatusFilter(undefined)}
                >
                  <ThemedText
                    style={[
                      styles.filterButtonText,
                      !statusFilter && styles.filterButtonTextActive,
                    ]}
                  >
                    Todos
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.filterButton,
                    { backgroundColor: colors.backgroundItems },
                    statusFilter === "Em acompanhamento" &&
                      styles.filterButtonActive,
                  ]}
                  onPress={() => setStatusFilter("Em acompanhamento")}
                >
                  <ThemedText
                    style={[
                      styles.filterButtonText,
                      statusFilter === "Em acompanhamento" &&
                        styles.filterButtonTextActive,
                    ]}
                  >
                    Acompanhamento
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.filterButton,
                    { backgroundColor: colors.backgroundItems },
                    statusFilter === "Pós-parto" && styles.filterButtonActive,
                  ]}
                  onPress={() => setStatusFilter("Pós-parto")}
                >
                  <ThemedText
                    style={[
                      styles.filterButtonText,
                      statusFilter === "Pós-parto" &&
                        styles.filterButtonTextActive,
                    ]}
                  >
                    Pós-parto Ativo
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.filterButton,
                    { backgroundColor: colors.backgroundItems },
                    statusFilter === "Concluído" && styles.filterButtonActive,
                  ]}
                  onPress={() => setStatusFilter("Concluído")}
                >
                  <ThemedText
                    style={[
                      styles.filterButtonText,
                      statusFilter === "Concluído" &&
                        styles.filterButtonTextActive,
                    ]}
                  >
                    Concluídos
                  </ThemedText>
                </TouchableOpacity>
              </ScrollView>
            </ThemedView>
          </ThemedView>

          {/* Contador */}
          <ThemedText style={styles.counter}>
            {patients?.length || 0}{" "}
            {patients?.length === 1 ? "paciente" : "pacientes"}
          </ThemedText>
        </ThemedView>

        {/* Lista de pacientes */}
        <FlatList
          data={patients}
          renderItem={renderPatientCard}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refetch}
              colors={["#e91e63"]}
              tintColor="#e91e63"
            />
          }
          showsVerticalScrollIndicator={false}
        />

        {/* Botão Flutuante para Adicionar */}
        <TouchableOpacity
          style={styles.fab}
          onPress={handleCreatePatient}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </ThemedView>

      <PatientModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSavePatient}
        patient={selectedPatient as any}
        mode={modalMode}
        loading={createPatientMutation.isPending || updatePatientMutation.isPending}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  listContent: {
    paddingBottom: 80,
  },
  cardContainer: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  searchWrapper: {
    position: "relative",
  },
  searchIcon: {
    position: "absolute",
    left: 16,
    top: 16,
    zIndex: 1,
  },
  searchInput: {
    paddingLeft: 48,
    paddingRight: 48,
    borderRadius: 25,
  },
  clearButton: {
    position: "absolute",
    right: 16,
    top: 3.5,
    zIndex: 1,
    padding: 4,
  },
  clearButtonText: {
    fontSize: 20,
    opacity: 0.6,
  },
  filtersContainer: {
    marginTop: 12,
    marginBottom: 12,
  },
  filtersLabel: {
    fontSize: 14,
    marginBottom: 8,
    opacity: 0.7,
  },
  filterButtons: {
    flexDirection: "row",
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#ddd",
    marginHorizontal: 4,
  },
  filterButtonActive: {
    backgroundColor: "#e91e63",
    borderColor: "#e91e63",
  },
  filterButtonText: {
    fontSize: 14,
  },
  filterButtonTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  counter: {
    fontSize: 14,
    textAlign: "center",
    opacity: 0.6,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    marginBottom: 8,
    opacity: 0.5,
  },
  emptyStateSubtext: {
    fontSize: 14,
    opacity: 0.4,
  },
  emptyList: {
    flexGrow: 1,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#e91e63",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 32,
    color: "#fff",
    fontWeight: "300",
  },
  syncButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
});
