import { Feather } from "@expo/vector-icons";
import {
  endOfMonth,
  format,
  isSameDay,
  isWithinInterval,
  parseISO,
  startOfMonth,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInLeft,
  SlideInRight,
  SlideOutLeft,
  SlideOutRight,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { PatientModal } from "../../components/PatientModal";
import { ThemedText, ThemedView } from "../../components/themed-components";
import { useThemeColors } from "../../hooks/use-color-scheme";
import { useProfile } from "../../hooks/useAuth";
import { useCreatePatient, usePatients, useUpdatePatient } from "../../hooks/usePatients";

// Configuração da localização em português
LocaleConfig.locales["pt"] = {
  monthNames: [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ],
  monthNamesShort: [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ],
  dayNames: [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
  ],
  dayNamesShort: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
  today: "Hoje",
};
LocaleConfig.defaultLocale = "pt";

import { Patient } from "../../services/patientsService";

export default function CalendarScreen() {
  const colors = useThemeColors();
  const [selectedDate, setSelectedDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );
  const [currentMonth, setCurrentMonth] = useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );

  // Estados do modal
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [previousMonth, setPreviousMonth] = useState<string>("");
  const [animationDirection, setAnimationDirection] = useState<
    "left" | "right"
  >("right");

  // Estados do pop-up do dia
  const [dayPopupVisible, setDayPopupVisible] = useState(false);
  const [selectedDayDate, setSelectedDayDate] = useState<string>("");

  const { data: profile } = useProfile();
  const { data: patients, isLoading, error } = usePatients(profile?.id);

  // Mutations para CRUD de pacientes
  const createPatientMutation = useCreatePatient();
  const updatePatientMutation = useUpdatePatient();

  // Funções do modal
  const handleCreatePatient = () => {
    setSelectedPatient(null);
    setModalMode("create");
    setModalVisible(true);
  };

  const handleEditPatient = (patient: any) => {
    setSelectedPatient(patient);
    setModalMode("edit");
    setModalVisible(true);
  };

  const handleSavePatient = async (patientData: any) => {
    try {
      if (!profile?.id) {
        console.error("Erro: ID do médico não encontrado");
        return;
      }

      // Mapear os campos do modal para o formato do backend
      const mappedData = {
        name: patientData.name,
        surname: patientData.surname || null,
        dateOfBirth: patientData.birthDate || null,
        phoneNumber: patientData.phone || null,
        color: patientData.color || "#e91e63",
        EDD: patientData.EDD,
        assistanceDaysBeforeEDD: patientData.assistanceDaysBeforeEDD || 15,
        assistanceDaysAfterEDD: patientData.assistanceDaysAfterEDD || 42,
        pregnancyStatus: "Em acompanhamento", // Status padrão
        parity: patientData.parity || null,
        observation: patientData.observations || null,
        doctorId: profile.id,
      };

      if (modalMode === "create") {
        await createPatientMutation.mutateAsync(mappedData);
      } else if (selectedPatient?.id) {
        await updatePatientMutation.mutateAsync({
          id: selectedPatient.id,
          data: mappedData,
        });
      }
      
      setModalVisible(false);
    } catch (error) {
      console.error("Erro ao salvar paciente:", error);
      Alert.alert(
        "Erro",
        "Não foi possível salvar os dados da paciente. Tente novamente.",
        [{ text: "OK" }]
      );
    }
  };

  // Funções do pop-up do dia
  const handleDayPress = (day: any) => {
    setSelectedDate(day.dateString);
    setSelectedDayDate(day.dateString);
    setDayPopupVisible(true);
  };

  const closeDayPopup = () => {
    setDayPopupVisible(false);
    setSelectedDayDate("");
  };

  // Filtrar pacientes do dia selecionado
  const getPatientsForDay = useMemo(() => {
    if (!patients || !selectedDayDate) return { inCare: [], delivery: [] };

    const selectedDateObj = parseISO(selectedDayDate);
    
    const inCare = patients.filter(patient => {
      const eddDate = parseISO(patient.EDD);
      const daysToEDD = Math.floor((eddDate.getTime() - selectedDateObj.getTime()) / (1000 * 60 * 60 * 24));
      
      // Verifica se a data selecionada está no período de assistência
      return daysToEDD <= patient.assistanceDaysBeforeEDD && daysToEDD >= -patient.assistanceDaysAfterEDD;
    });

    const delivery = patients.filter(patient => {
      const eddDate = parseISO(patient.EDD);
      return isSameDay(eddDate, selectedDateObj);
    });

    return { inCare, delivery };
  }, [patients, selectedDayDate]);

  // Gerar eventos do calendário para eventos multi-dia
  const calendarEvents = useMemo(() => {
    if (!patients) return {};

    const events: any = {};
    console.log('Gerando eventos do calendário para', patients.length, 'pacientes');

    patients.forEach((patient: Patient) => {
      if (!patient.EDD) {
        return;
      }

      const eddDate = parseISO(patient.EDD);
      const assistanceStart = new Date(eddDate);
      assistanceStart.setDate(
        assistanceStart.getDate() - (patient.assistanceDaysBeforeEDD || 0)
      );

      const assistanceEnd = new Date(eddDate);
      assistanceEnd.setDate(
        assistanceEnd.getDate() + (patient.assistanceDaysAfterEDD || 0)
      );

      console.log(`Paciente ${patient.name}: EDD=${patient.EDD}, Período: ${format(assistanceStart, 'yyyy-MM-dd')} até ${format(assistanceEnd, 'yyyy-MM-dd')}`);

      // Criar marcação para cada dia do período de assistência
      const currentDate = new Date(assistanceStart);
      while (currentDate <= assistanceEnd) {
        const dateString = format(currentDate, "yyyy-MM-dd");

        if (!events[dateString]) {
          events[dateString] = {
            periods: [],
            marked: true,
          };
        }

        // Verificar se é o primeiro, último ou meio do período
        const isStart =
          format(currentDate, "yyyy-MM-dd") ===
          format(assistanceStart, "yyyy-MM-dd");
        const isEnd =
          format(currentDate, "yyyy-MM-dd") ===
          format(assistanceEnd, "yyyy-MM-dd");

        events[dateString].periods.push({
          startingDay: isStart,
          endingDay: isEnd,
          color: patient.color || colors.primary,
        });

        currentDate.setDate(currentDate.getDate() + 1);
      }

      // Adicionar fita especial para o dia do EDD (parto) - mais destacada
      const eddDateString = format(eddDate, "yyyy-MM-dd");
      if (!events[eddDateString]) {
        events[eddDateString] = {
          periods: [],
          marked: true,
        };
      }
      
      // Adicionar período especial para o dia do parto (mais destacado)
      events[eddDateString].periods.push({
        startingDay: true,
        endingDay: true,
        color: patient.color || colors.primary,
        textColor: '#fff',
      });
    });

    console.log('Eventos gerados:', Object.keys(events).length, 'dias com eventos');
    console.log('Primeiros eventos:', Object.keys(events).slice(0, 5));
    return events;
  }, [patients, colors.primary]);

  // Pacientes do mês atual
  const currentMonthPatients = useMemo(() => {
    if (!patients) return [];

    const monthStart = startOfMonth(parseISO(currentMonth));
    const monthEnd = endOfMonth(parseISO(currentMonth));

    return patients.filter((patient: Patient) => {
      if (!patient.EDD) {
        return false;
      }

      const eddDate = parseISO(patient.EDD);
      const assistanceStart = new Date(eddDate);
      assistanceStart.setDate(
        assistanceStart.getDate() - (patient.assistanceDaysBeforeEDD || 0)
      );

      const assistanceEnd = new Date(eddDate);
      assistanceEnd.setDate(
        assistanceEnd.getDate() + (patient.assistanceDaysAfterEDD || 0)
      );

      // Verifica se o período de assistência se sobrepõe ao mês atual
      return (
        isWithinInterval(monthStart, {
          start: assistanceStart,
          end: assistanceEnd,
        }) ||
        isWithinInterval(monthEnd, {
          start: assistanceStart,
          end: assistanceEnd,
        }) ||
        isWithinInterval(assistanceStart, {
          start: monthStart,
          end: monthEnd,
        }) ||
        isWithinInterval(assistanceEnd, { start: monthStart, end: monthEnd })
      );
    });
  }, [patients, currentMonth]);

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText style={styles.loadingText}>
            Carregando calendário...
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <ThemedView style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>
            Erro ao carregar dados: {error.message}
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ThemedView style={styles.container}>
        {/* Header */}
        <ThemedView style={styles.header}>
          <View style={styles.headerContent}>
            <ThemedText style={styles.headerTitle}>
              Calendário de Pacientes
            </ThemedText>
          </View>
          <Animated.View
            key={`header-${currentMonthPatients.length}`}
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(200)}
          >
            <ThemedText style={styles.headerSubtitle}>
              {currentMonthPatients.length}{" "}
              {currentMonthPatients.length === 1
                ? "paciente em acompanhamento"
                : "pacientes em acompanhamento"}
            </ThemedText>
          </Animated.View>
        </ThemedView>

        {/* Calendário */}
        <Animated.View
          key={currentMonth}
          entering={
            animationDirection === "right"
              ? SlideInRight.duration(300)
              : SlideInLeft.duration(300)
          }
          exiting={
            animationDirection === "right"
              ? SlideOutLeft.duration(300)
              : SlideOutRight.duration(300)
          }
          style={styles.calendarContainer}
        >
          <Calendar
            current={currentMonth}
            onDayPress={handleDayPress}
            onMonthChange={(month) => {
              const current = parseISO(currentMonth);
              const next = parseISO(month.dateString);

              // Determinar direção da animação
              const direction = next > current ? "right" : "left";
              setAnimationDirection(direction);
              setPreviousMonth(currentMonth);
              setCurrentMonth(month.dateString);
            }}
            markingType="multi-period"
            markedDates={calendarEvents}
            theme={{
              backgroundColor: colors.background,
              calendarBackground: colors.background,
              textSectionTitleColor: colors.text,
              selectedDayBackgroundColor: colors.primary,
              selectedDayTextColor: colors.background,
              todayTextColor: colors.primary,
              dayTextColor: colors.text,
              textDisabledColor: colors.text + "40",
              dotColor: colors.primary,
              selectedDotColor: colors.background,
              arrowColor: colors.primary,
              monthTextColor: colors.text,
              indicatorColor: colors.primary,
              textDayFontWeight: "500",
              textMonthFontWeight: "bold",
              textDayHeaderFontWeight: "600",
              textDayFontSize: 18,
              textMonthFontSize: 20,
              textDayHeaderFontSize: 16,
            }}
            enableSwipeMonths={true}
            hideExtraDays={false}
            firstDay={0} // Domingo como primeiro dia
            style={styles.calendar}
          />
        </Animated.View>

        {/* Legenda */}
        <ThemedView style={styles.legend}>
          <Animated.View
            key={`legend-${currentMonth}`}
            entering={FadeIn.duration(400).delay(200)}
            exiting={FadeOut.duration(200)}
          >
            {currentMonthPatients.length === 0 ? (
              <ThemedText style={styles.legendText}>
                • Nenhuma paciente em período de atendimento neste mês
              </ThemedText>
            ) : (
              <>
                <View>
                  {currentMonthPatients.map((patient: Patient) => {
                    const fullName = `${patient.name} ${
                      patient.surname || ""
                    }`.trim();

                    return (
                      <View key={patient.id} style={styles.patientItem}>
                        <View
                          style={[
                            styles.colorIndicator,
                            {
                              backgroundColor: patient.color || colors.primary,
                            },
                          ]}
                        />
                        <ThemedText style={styles.patientName}>
                          {fullName}
                        </ThemedText>
                      </View>
                    );
                  })}
                </View>
              </>
            )}
          </Animated.View>
        </ThemedView>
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
        patient={selectedPatient}
        mode={modalMode}
        loading={createPatientMutation.isPending || updatePatientMutation.isPending}
      />

      {/* Pop-up do Dia */}
      <Modal
        visible={dayPopupVisible}
        transparent
        animationType="fade"
        onRequestClose={closeDayPopup}
      >
        <View style={styles.dayPopupOverlay}>
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            style={[styles.dayPopupContainer, { backgroundColor: colors.background }]}
          >
            {/* Header */}
            <View style={[styles.dayPopupHeader, { borderBottomColor: colors.text + '20' }]}>
              <ThemedText style={styles.dayPopupTitle}>
                {selectedDayDate ? format(parseISO(selectedDayDate), "dd 'de' MMMM", { locale: ptBR }) : ''}
              </ThemedText>
              <TouchableOpacity onPress={closeDayPopup} style={styles.dayPopupCloseButton}>
                <Feather name="x" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Conteúdo */}
            <ScrollView style={styles.dayPopupContent} showsVerticalScrollIndicator={false}>
              {/* Partos marcados */}
              {getPatientsForDay.delivery.length > 0 && (
                <View style={styles.daySection}>
                  <View style={styles.daySectionHeader}>
                    <View style={[styles.daySectionIcon, { backgroundColor: '#e74c3c' }]}>
                      <Feather name="heart" size={16} color="#fff" />
                    </View>
                    <ThemedText style={styles.daySectionTitle}>
                      Partos Marcados ({getPatientsForDay.delivery.length})
                    </ThemedText>
                  </View>
                  {getPatientsForDay.delivery.map((patient) => {
                    const fullName = `${patient.name} ${patient.surname || ""}`.trim();
                    return (
                      <View key={`delivery-${patient.id}`} style={[styles.dayPatientItem, { backgroundColor: colors.backgroundItems }]}>
                        <View style={[styles.dayPatientColor, { backgroundColor: patient.color || colors.primary }]} />
                        <View style={styles.dayPatientInfo}>
                          <ThemedText style={styles.dayPatientName}>{fullName}</ThemedText>
                          <ThemedText style={styles.dayPatientDetail}>Data Provável do Parto</ThemedText>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Pacientes em acompanhamento */}
              {getPatientsForDay.inCare.length > 0 && (
                <View style={styles.daySection}>
                  <View style={styles.daySectionHeader}>
                    <View style={[styles.daySectionIcon, { backgroundColor: colors.primary }]}>
                      <Feather name="users" size={16} color="#fff" />
                    </View>
                    <ThemedText style={styles.daySectionTitle}>
                      Em Acompanhamento ({getPatientsForDay.inCare.length})
                    </ThemedText>
                  </View>
                  {getPatientsForDay.inCare.map((patient) => {
                    const fullName = `${patient.name} ${patient.surname || ""}`.trim();
                    const eddDate = parseISO(patient.EDD);
                    const daysToEDD = Math.floor((eddDate.getTime() - parseISO(selectedDayDate).getTime()) / (1000 * 60 * 60 * 24));
                    const weeksToEDD = Math.floor(daysToEDD / 7);
                    
                    return (
                      <View key={`care-${patient.id}`} style={[styles.dayPatientItem, { backgroundColor: colors.backgroundItems }]}>
                        <View style={[styles.dayPatientColor, { backgroundColor: patient.color || colors.primary }]} />
                        <View style={styles.dayPatientInfo}>
                          <ThemedText style={styles.dayPatientName}>{fullName}</ThemedText>
                          <ThemedText style={styles.dayPatientDetail}>
                            {daysToEDD > 0 ? `${weeksToEDD}s ${daysToEDD % 7}d para o parto` : `${Math.abs(daysToEDD)} dias pós-parto`}
                          </ThemedText>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Mensagem quando não há pacientes */}
              {getPatientsForDay.delivery.length === 0 && getPatientsForDay.inCare.length === 0 && (
                <View style={styles.dayEmptyState}>
                  <Feather name="calendar" size={40} color={colors.text + '40'} />
                  <ThemedText style={[styles.dayEmptyText, { color: colors.text + '60' }]}>
                    Nenhuma paciente neste dia
                  </ThemedText>
                </View>
              )}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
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
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    opacity: 0.6,
  },
  calendarContainer: {
    flex: 1,
  },
  calendar: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    minHeight: 350,
  },
  legend: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  legendText: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 4,
    paddingRight: 30,
  },
  patientItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  patientName: {
    fontSize: 16,
    fontWeight: "500",
  },
  fab: {
    position: "absolute",
    right: 10,
    bottom: 3,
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
  // Estilos do pop-up do dia
  dayPopupOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  dayPopupContainer: {
    width: Dimensions.get("window").width * 0.85,
    maxHeight: Dimensions.get("window").height * 0.7,
    borderRadius: 16,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  dayPopupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
  },
  dayPopupTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  dayPopupCloseButton: {
    padding: 4,
  },
  dayPopupContent: {
    maxHeight: Dimensions.get("window").height * 0.5,
    padding: 20,
  },
  daySection: {
    marginBottom: 20,
  },
  daySectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  daySectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  daySectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  dayPatientItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  dayPatientColor: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  dayPatientInfo: {
    flex: 1,
  },
  dayPatientName: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 2,
  },
  dayPatientDetail: {
    fontSize: 13,
    opacity: 0.7,
  },
  dayEmptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  dayEmptyText: {
    fontSize: 16,
    marginTop: 12,
    textAlign: "center",
  },
});
