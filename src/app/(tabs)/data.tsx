import { addDays, differenceInDays, endOfMonth, format, parseISO, startOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import React, { useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText, ThemedView } from '../../components/themed-components';
import { useThemeColors } from '../../hooks/use-color-scheme';
import { useProfile } from '../../hooks/useAuth';
import { usePatients } from '../../hooks/usePatients';
import { formatGestationalAge, isInAssistancePeriod } from '../../utils/dateUtils';

export default function DataScreen() {
  const colors = useThemeColors();
  const { data: profile } = useProfile();
  const { data: patients, isLoading, error } = usePatients(profile?.id);

  const stats = useMemo(() => {
    if (!patients) return null;

    const now = new Date();
    const currentMonth = startOfMonth(now);
    const nextMonth = endOfMonth(now);
    const next7Days = addDays(now, 7);
    const next30Days = addDays(now, 30);

    const birthsThisMonth = patients.filter(patient => {
      const eddDate = parseISO(patient.EDD);
      return eddDate >= currentMonth && eddDate <= nextMonth;
    });

    const upcomingBirths = patients.filter(patient => {
      const eddDate = parseISO(patient.EDD);
      return eddDate >= now && eddDate <= next7Days;
    }).sort((a, b) => parseISO(a.EDD).getTime() - parseISO(b.EDD).getTime());

    const next30DaysBirths = patients.filter(patient => {
      const eddDate = parseISO(patient.EDD);
      return eddDate >= now && eddDate <= next30Days;
    });

    const patientsInCare = patients.filter(patient => 
      isInAssistancePeriod(
        patient.EDD,
        patient.assistanceDaysBeforeEDD || 0,
        patient.assistanceDaysAfterEDD || 0
      )
    );

    const overdueBirths = patients.filter(patient => {
      const eddDate = parseISO(patient.EDD);
      return eddDate < now && !patient.babyBirthDate;
    });

    const firstTrimester = patients.filter(patient => {
      const gestationalAge = formatGestationalAge(patient.EDD);
      const weeks = parseInt(gestationalAge.split('+')[0]);
      return weeks <= 12;
    });

    const secondTrimester = patients.filter(patient => {
      const gestationalAge = formatGestationalAge(patient.EDD);
      const weeks = parseInt(gestationalAge.split('+')[0]);
      return weeks > 12 && weeks <= 28;
    });

    const thirdTrimester = patients.filter(patient => {
      const gestationalAge = formatGestationalAge(patient.EDD);
      const weeks = parseInt(gestationalAge.split('+')[0]);
      return weeks > 28;
    });

    return {
      totalPatients: patients.length,
      birthsThisMonth: birthsThisMonth.length,
      upcomingBirths,
      next30DaysBirths: next30DaysBirths.length,
      patientsInCare: patientsInCare.length,
      overdueBirths: overdueBirths.length,
      firstTrimester: firstTrimester.length,
      secondTrimester: secondTrimester.length,
      thirdTrimester: thirdTrimester.length,
    };
  }, [patients]);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText style={styles.loadingText}>Carregando dados...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error || !stats) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ThemedView style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>
            Erro ao carregar dados: {error?.message || 'Dados não disponíveis'}
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.header}>
          <ThemedText style={styles.headerTitle}>Painel de Dados</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            {format(new Date(), "dd 'de' MMMM, yyyy", { locale: ptBR })}
          </ThemedText>
        </ThemedView>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: colors.backgroundItems }]}>
              <ThemedText style={[styles.statNumber, { color: colors.primary }]}>
                {stats.totalPatients}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Total de Pacientes</ThemedText>
            </View>
            
            <View style={[styles.statCard, { backgroundColor: colors.backgroundItems }]}>
              <ThemedText style={[styles.statNumber, { color: '#e74c3c' }]}>
                {stats.birthsThisMonth}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Partos este Mês</ThemedText>
            </View>

            <View style={[styles.statCard, { backgroundColor: colors.backgroundItems }]}>
              <ThemedText style={[styles.statNumber, { color: '#f39c12' }]}>
                {stats.patientsInCare}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Em Atendimento</ThemedText>
            </View>

            <View style={[styles.statCard, { backgroundColor: colors.backgroundItems }]}>
              <ThemedText style={[styles.statNumber, { color: '#e67e22' }]}>
                {stats.overdueBirths}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Partos Atrasados</ThemedText>
            </View>
          </View>

          <ThemedView style={[styles.section, { backgroundColor: colors.backgroundItems }]}>
            <ThemedText style={styles.sectionTitle}>Próximos Partos (7 dias)</ThemedText>
            {stats.upcomingBirths.length === 0 ? (
              <ThemedText style={styles.emptyText}>
                Nenhum parto previsto para os próximos 7 dias
              </ThemedText>
            ) : (
              stats.upcomingBirths.slice(0, 3).map((patient) => (
                <View key={patient.id} style={styles.upcomingBirthItem}>
                  <View 
                    style={[styles.colorIndicator, { backgroundColor: patient.color || colors.primary }]} 
                  />
                  <View style={styles.birthDetails}>
                    <ThemedText style={styles.patientName}>
                      {`${patient.name} ${patient.surname || ''}`.trim()}
                    </ThemedText>
                    <ThemedText style={styles.birthDate}>
                      {format(parseISO(patient.EDD), "dd/MM/yyyy")} • {formatGestationalAge(patient.EDD)}
                    </ThemedText>
                  </View>
                  <View style={[styles.daysBadge, { backgroundColor: colors.primary + '20' }]}>
                    <ThemedText style={[styles.daysText, { color: colors.primary }]}>
                      {differenceInDays(parseISO(patient.EDD), new Date()) === 0 
                        ? 'Hoje' 
                        : `${differenceInDays(parseISO(patient.EDD), new Date())}d`}
                    </ThemedText>
                  </View>
                </View>
              ))
            )}
          </ThemedView>

          <ThemedView style={[styles.section, { backgroundColor: colors.backgroundItems }]}>
            <ThemedText style={styles.sectionTitle}>Distribuição por Trimestre</ThemedText>
            <View style={styles.trimesterGrid}>
              <View style={styles.trimesterCard}>
                <ThemedText style={[styles.trimesterNumber, { color: '#27ae60' }]}>
                  {stats.firstTrimester}
                </ThemedText>
                <ThemedText style={styles.trimesterLabel}>1º Trimestre</ThemedText>
                <ThemedText style={styles.trimesterSubtitle}>0-12 semanas</ThemedText>
              </View>
              
              <View style={styles.trimesterCard}>
                <ThemedText style={[styles.trimesterNumber, { color: '#3498db' }]}>
                  {stats.secondTrimester}
                </ThemedText>
                <ThemedText style={styles.trimesterLabel}>2º Trimestre</ThemedText>
                <ThemedText style={styles.trimesterSubtitle}>13-28 semanas</ThemedText>
              </View>
              
              <View style={styles.trimesterCard}>
                <ThemedText style={[styles.trimesterNumber, { color: '#9b59b6' }]}>
                  {stats.thirdTrimester}
                </ThemedText>
                <ThemedText style={styles.trimesterLabel}>3º Trimestre</ThemedText>
                <ThemedText style={styles.trimesterSubtitle}>29+ semanas</ThemedText>
              </View>
            </View>
          </ThemedView>

          <ThemedView style={[styles.section, { backgroundColor: colors.backgroundItems }]}>
            <ThemedText style={styles.sectionTitle}>Métricas do Mês</ThemedText>
            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <ThemedText style={[styles.metricNumber, { color: colors.primary }]}>
                  {stats.next30DaysBirths}
                </ThemedText>
                <ThemedText style={styles.metricLabel}>Próximos 30 dias</ThemedText>
              </View>
              
              <View style={styles.metricItem}>
                <ThemedText style={[styles.metricNumber, { color: '#16a085' }]}>
                  {stats.totalPatients > 0 ? Math.round((stats.patientsInCare / stats.totalPatients) * 100) : 0}%
                </ThemedText>
                <ThemedText style={styles.metricLabel}> Taxa de Atendimento</ThemedText>
              </View>
            </View>
          </ThemedView>
        </ScrollView>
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
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#e74c3c',
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    opacity: 0.7,
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 0,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.8,
  },
  section: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  upcomingBirthItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  colorIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  birthDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  birthDate: {
    fontSize: 14,
    opacity: 0.7,
  },
  daysBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  daysText: {
    fontSize: 12,
    fontWeight: '600',
  },
  trimesterGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trimesterCard: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  trimesterNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  trimesterLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  trimesterSubtitle: {
    fontSize: 12,
    opacity: 0.6,
    textAlign: 'center',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  metricLabel: {
    fontSize: 14,
    opacity: 0.8,
    textAlign: 'center',
  },
});