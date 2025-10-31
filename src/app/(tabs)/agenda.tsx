import { parseISO } from 'date-fns';
import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-big-calendar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText, ThemedView } from '../../components/themed-components';
import { useThemeColors } from '../../hooks/use-color-scheme';
import { useProfile } from '../../hooks/useAuth';
import { usePatients } from '../../hooks/usePatients';
import { formatGestationalAge, isInAssistancePeriod } from '../../utils/dateUtils';

interface CalendarEvent {
  title: string;
  start: Date;
  end: Date;
  patient: any;
}

export default function AgendaScreen() {
  const colors = useThemeColors();
  const { data: profile } = useProfile();
  const { data: patients, isLoading } = usePatients(profile?.id);

  // Converter pacientes para eventos multi-dia do calendário
  const events = useMemo<CalendarEvent[]>(() => {
    if (!patients) return [];

    const multiDayEvents: CalendarEvent[] = [];

    patients.forEach((patient) => {
      // Verificar se está em período de assistência
      if (!patient.EDD || !isInAssistancePeriod(
        patient.EDD,
        patient.assistanceDaysBeforeEDD || 0,
        patient.assistanceDaysAfterEDD || 0
      )) {
        return;
      }

      const eddDate = parseISO(patient.EDD);
      const assistanceStart = new Date(eddDate);
      assistanceStart.setDate(assistanceStart.getDate() - (patient.assistanceDaysBeforeEDD || 0));
      assistanceStart.setHours(0, 0, 0, 0); // Início do dia
      
      const assistanceEnd = new Date(eddDate);
      assistanceEnd.setDate(assistanceEnd.getDate() + (patient.assistanceDaysAfterEDD || 0));
      assistanceEnd.setHours(23, 59, 59, 999); // Final do dia

      const fullName = `${patient.name} ${patient.surname || ''}`.trim();

      multiDayEvents.push({
        title: fullName,
        start: assistanceStart,
        end: assistanceEnd,
        patient: patient,
      });
    });

    return multiDayEvents;
  }, [patients]);

  // Componente customizado para renderizar cada evento multi-dia
  const renderEvent = (event: CalendarEvent) => {
    const ig = formatGestationalAge(event.patient.EDD);
    const assistanceDays = (event.patient.assistanceDaysBeforeEDD || 0) + (event.patient.assistanceDaysAfterEDD || 0);
    
    return (
      <TouchableOpacity 
        style={[
          styles.eventCard,
          { backgroundColor: event.patient.color || colors.primary }
        ]}
        activeOpacity={0.8}
      >
        <ThemedText style={styles.eventTitle} numberOfLines={1}>
          {event.title}
        </ThemedText>
        <ThemedText style={styles.eventSubtitle} numberOfLines={1}>
          {assistanceDays}d • {ig}
        </ThemedText>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#e91e63" />
          <ThemedText style={styles.loadingText}>Carregando agenda...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <ThemedView style={styles.header}>
          <ThemedText style={styles.headerTitle}>Agenda de Atendimento</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            {events.length} {events.length === 1 ? 'período de atendimento' : 'períodos de atendimento'}
          </ThemedText>
        </ThemedView>

        {/* Calendário Big Calendar */}
        <Calendar
          events={events}
          height={600}
          mode="month"
          renderEvent={renderEvent}
          eventCellStyle={(event) => ({
            backgroundColor: event.patient.color || colors.primary,
            borderRadius: 6,
            padding: 2,
            opacity: 0.9,
            borderWidth: 1,
            borderColor: event.patient.color ? event.patient.color + '40' : colors.primary + '40',
          })}
          theme={{
            palette: {
              primary: {
                main: colors.primary,
                contrastText: '#ffffff',
              },
              gray: {
                '100': colors.background,
                '200': colors.backgroundItems,
                '300': colors.border,
                '500': colors.text,
                '800': colors.text,
              },
            },
          }}
        />

        {/* Legenda */}
        <ThemedView style={styles.legend}>
          <ThemedText style={styles.legendTitle}>Legenda:</ThemedText>
          <ThemedText style={styles.legendText}>
            • Cada faixa colorida representa o período de atendimento de uma paciente
          </ThemedText>
          <ThemedText style={styles.legendText}>
            • Os eventos se estendem por vários dias conforme o período configurado
          </ThemedText>
          <ThemedText style={styles.legendText}>
            • Navegue entre semanas/meses para ver todos os períodos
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    opacity: 0.6,
  },
  eventCard: {
    borderRadius: 6,
    padding: 6,
    marginBottom: 1,
    overflow: 'hidden',
    minHeight: 24,
    justifyContent: 'center',
  },
  eventTitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  eventSubtitle: {
    fontSize: 8,
    color: '#ffffff',
    opacity: 0.95,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  legend: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  legendText: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 4,
  },
});
