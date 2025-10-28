import InputText from "@/src/components/input";
import { useThemeColors } from "@/src/hooks/use-color-scheme";
import { SimpleLineIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ListItem from "../../components/listItem";
import { ThemedText, ThemedView } from "../../components/themed-components";
import { useProfile } from "../../hooks/useAuth";
import { usePatientsFiltered } from "../../hooks/usePatients";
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
          // onPress={() => router.push(`/patient/${item.id}`)}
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
                    Pós-parto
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
          onPress={() => router.push("/cadastro")}
          activeOpacity={0.8}
        >
          <ThemedText style={styles.fabText}>+</ThemedText>
        </TouchableOpacity>
      </ThemedView>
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
});
