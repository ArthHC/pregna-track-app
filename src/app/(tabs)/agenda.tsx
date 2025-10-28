import { parseISO } from 'date-fns';
import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-big-calendar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText, ThemedView } from '../../components/themed-components';
import { useThemeColors } from '../../hooks/use-color-scheme';
import { useProfile } from '../../hooks/useAuth';
import { usePatients } from '../../hooks/usePatients';
import { formatGestationalAge } from '../../utils/dateUtils';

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

  // Converter pacientes para eventos do calendário
  const events = useMemo<CalendarEvent[]>(() => {
    if (!patients) return [];

    return patients.map((patient) => {
      const dppDate = parseISO(patient.EDD);
      const startDate = new Date(dppDate);
      startDate.setHours(9, 0, 0, 0); // 9h da manhã
      
      const endDate = new Date(dppDate);
      endDate.setHours(10, 0, 0, 0); // 10h (1 hora de duração)

      return {
        title: `${patient.name} ${patient.surname || ''}`.trim(),
        start: startDate,
        end: endDate,
        patient: patient,
      };
    });
  }, [patients]);

  // Componente customizado para renderizar cada evento
  const renderEvent = (event: CalendarEvent) => {
    const ig = formatGestationalAge(event.patient.EDD);
    
    return (
      <TouchableOpacity 
        style={[
          styles.eventCard,
          { backgroundColor: event.patient.color || '#e91e63' }
        ]}
        activeOpacity={0.8}
      >
        <ThemedText style={styles.eventTitle} numberOfLines={1}>
          {event.title}
        </ThemedText>
        <ThemedText style={styles.eventSubtitle} numberOfLines={1}>
          IG: {ig} • DPP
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
          <ThemedText style={styles.headerTitle}>Agenda de Partos</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            {events.length} {events.length === 1 ? 'parto previsto' : 'partos previstos'}
          </ThemedText>
        </ThemedView>

        {/* Calendário Big Calendar */}
        <Calendar
          events={events}
          height={600}
          mode="month"
          renderEvent={renderEvent}
          eventCellStyle={(event) => ({
            backgroundColor: event.patient.color || '#e91e63',
            borderRadius: 4,
            padding: 4,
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
            • Cada card colorido representa uma Data Provável de Parto (DPP)
          </ThemedText>
          <ThemedText style={styles.legendText}>
            • Deslize para navegar entre os meses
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
    borderRadius: 4,
    padding: 4,
    marginBottom: 2,
    overflow: 'hidden',
  },
  eventTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
  },
  eventSubtitle: {
    fontSize: 9,
    color: '#ffffff',
    opacity: 0.9,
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
