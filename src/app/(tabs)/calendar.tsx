import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';
import ListItem from '../../components/listItem';
import { ThemedText, ThemedView } from '../../components/themed-components';
import { useThemeColors } from '../../hooks/use-color-scheme';
import { useProfile } from '../../hooks/useAuth';
import { usePatients } from '../../hooks/usePatients';
import { formatDate, formatGestationalAge } from '../../utils/dateUtils';

export default function CalendarScreen() {
  const colors = useThemeColors();
  const [selectedDate, setSelectedDate] = useState<string>(
    format(new Date(), 'yyyy-MM-dd')
  );

  const { data: profile } = useProfile();
  const { data: patients, isLoading } = usePatients(profile?.id);

  // Marcar todas as datas de DPP (Data Provável de Parto)
  const markedDates = useMemo(() => {
    if (!patients) return {};

    const marks: any = {};

    patients.forEach((patient) => {
      const dppDate = format(parseISO(patient.EDD), 'yyyy-MM-dd');
      const patientColor = patient.color || '#e91e63';

      // Marca a data de DPP
      marks[dppDate] = {
        marked: true,
        dotColor: patientColor,
        selected: dppDate === selectedDate,
        selectedColor: dppDate === selectedDate ? patientColor : undefined,
      };
    });

    // Se a data selecionada não tem marcação, adiciona
    if (!marks[selectedDate]) {
      marks[selectedDate] = {
        selected: true,
        selectedColor: colors.primary,
      };
    }

    return marks;
  }, [patients, selectedDate, colors.primary]);

  // Filtrar pacientes do dia selecionado
  const patientsOfSelectedDate = useMemo(() => {
    if (!patients) return [];

    return patients.filter((patient) => {
      const dppDate = format(parseISO(patient.EDD), 'yyyy-MM-dd');
      return dppDate === selectedDate;
    });
  }, [patients, selectedDate]);

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#e91e63" />
          <ThemedText style={styles.loadingText}>Carregando calendário...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.container}>
        {/* Calendário */}
        <Calendar
          current={selectedDate}
          onDayPress={handleDayPress}
          markedDates={markedDates}
          theme={{
            backgroundColor: colors.background,
            calendarBackground: colors.background,
            textSectionTitleColor: colors.text,
            selectedDayBackgroundColor: colors.primary,
            selectedDayTextColor: '#ffffff',
            todayTextColor: colors.primary,
            dayTextColor: colors.text,
            textDisabledColor: colors.text + '40',
            dotColor: colors.primary,
            selectedDotColor: '#ffffff',
            arrowColor: colors.primary,
            monthTextColor: colors.text,
            indicatorColor: colors.primary,
            textDayFontWeight: '400',
            textMonthFontWeight: 'bold',
            textDayHeaderFontWeight: '500',
            textDayFontSize: 16,
            textMonthFontSize: 18,
            textDayHeaderFontSize: 14,
          }}
          style={styles.calendar}
        />

        {/* Lista de pacientes do dia */}
        <ThemedView style={styles.agendaContainer}>
          <ThemedText style={styles.agendaTitle}>
            {format(parseISO(selectedDate), "dd 'de' MMMM", { locale: ptBR })}
          </ThemedText>

          {patientsOfSelectedDate.length === 0 ? (
            <ThemedView style={styles.emptyState}>
              <ThemedText style={styles.emptyStateText}>
                Nenhum parto previsto para este dia
              </ThemedText>
            </ThemedView>
          ) : (
            <ScrollView 
              style={styles.patientsList}
              showsVerticalScrollIndicator={false}
            >
              {patientsOfSelectedDate.map((patient) => {
                const fullName = `${patient.name} ${patient.surname || ''}`.trim();
                return (
                  <ThemedView key={patient.id} style={styles.patientCard}>
                    <ListItem
                      patientId={patient.id}
                      name={fullName}
                      color={patient.color || '#e91e63'}
                      dpp={formatDate(patient.EDD)}
                      ig={formatGestationalAge(patient.EDD)}
                      gpa={patient.parity || undefined}
                      assistancePeriod={`${patient.assistanceDaysBeforeEDD}d antes - ${patient.assistanceDaysAfterEDD}d depois`}
                    />
                  </ThemedView>
                );
              })}
            </ScrollView>
          )}
        </ThemedView>

        {/* Legenda */}
        <ThemedView style={styles.legend}>
          <ThemedText style={styles.legendText}>
            • Pontos coloridos = Data Provável de Parto (DPP)
          </ThemedText>
        </ThemedView>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  calendar: {
    marginBottom: 10,
  },
  agendaContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  agendaTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textTransform: 'capitalize',
  },
  patientsList: {
    flex: 1,
  },
  patientCard: {
    marginBottom: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    opacity: 0.5,
    textAlign: 'center',
  },
  legend: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  legendText: {
    fontSize: 12,
    opacity: 0.6,
  },
});
