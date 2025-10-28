import { useThemeColors } from "@/src/hooks/use-color-scheme";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ThemedText, ThemedView } from "../../components/themed-components";

const patientData = {
  name: "John Doe",
  color: "#3498db",
  dpp: "01-11-2025",
  ig: "33+2",
  gpa: "G2, A1, P1",
};

const appointments = [
  { id: 1, time: "09:00", title: "Consulta Pré-natal", patient: "Maria Silva" },
  { id: 2, time: "10:30", title: "Ultrassom", patient: "Ana Santos" },
  {
    id: 3,
    time: "14:00",
    title: "Consulta de Rotina",
    patient: "Carla Oliveira",
  },
  {
    id: 4,
    time: "15:30",
    title: "Exames Laboratoriais",
    patient: "Lucia Costa",
  },
];

export default function Index() {
  const [name, setName] = useState("");
  const colors = useThemeColors();
  const [selectedDate, setSelectedDate] = useState("15 de Outubro, 2025");

  const handlePress = () => {
    alert(`Clicou no botão, ${name}!`);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Infos</ThemedText>
        <ThemedText style={styles.subtitle}>{selectedDate}</ThemedText>
      </View>

      <ThemedText>Quantia de partos marcados para esse mês</ThemedText>
      <ThemedText>Próximo parto</ThemedText>
      <ThemedText>Partos no último mês</ThemedText>

      {/* <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.appointmentsContainer}>
              <ThemedText style={styles.sectionTitle}>Agendamentos de Hoje</ThemedText>
              
              {appointments.map((appointment) => (
                <TouchableOpacity
                  key={appointment.id}
                  style={[
                    styles.appointmentCard,
                    { 
                      backgroundColor: colors.backgroundItems,
                      borderLeftColor: colors.primary,
                    }
                  ]}
                >
                  <View style={styles.appointmentTime}>
                    <ThemedText style={styles.timeText}>{appointment.time}</ThemedText>
                  </View>
                  
                  <View style={styles.appointmentDetails}>
                    <ThemedText style={styles.appointmentTitle}>
                      {appointment.title}
                    </ThemedText>
                    <ThemedText style={styles.patientName}>
                      {appointment.patient}
                    </ThemedText>
                  </View>
    
                  <View style={[styles.statusDot, { backgroundColor: colors.primary }]} />
                </TouchableOpacity>
              ))}
            </View>
    
            <View style={styles.statsContainer}>
              <View style={[styles.statCard, { backgroundColor: colors.backgroundItems }]}>
                <ThemedText style={styles.statNumber}>4</ThemedText>
                <ThemedText style={styles.statLabel}>Consultas Hoje</ThemedText>
              </View>
              
              <View style={[styles.statCard, { backgroundColor: colors.backgroundItems }]}>
                <ThemedText style={styles.statNumber}>12</ThemedText>
                <ThemedText style={styles.statLabel}>Esta Semana</ThemedText>
              </View>
            </View>
          </ScrollView> */}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 50,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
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
  appointmentsContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  appointmentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  appointmentTime: {
    marginRight: 16,
  },
  timeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  appointmentDetails: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  patientName: {
    fontSize: 14,
    opacity: 0.7,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
    textAlign: "center",
  },
});
