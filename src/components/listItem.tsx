import { Feather } from "@expo/vector-icons";
import { StyleSheet, TouchableOpacity, TouchableOpacityProps } from "react-native";
import { useThemeColors } from "../hooks/use-color-scheme";
import { ThemedText, ThemedView } from "./themed-components";

type Props = TouchableOpacityProps & {
  patientId: string | number;
  name: string;
  color: string;
  dpp?: string;
  assistancePeriod?: string;
  ig: string;
  gpa?: string;
  status?: string;
  onDelete?: () => void;
};


export default function ListItem({id, name, dpp, ig, color, gpa, assistancePeriod, status, onDelete, ...rest }: Props) {
  const colors = useThemeColors();
  const isCompleted = status === "Concluído";

  return (
    <TouchableOpacity style={[
      styles.container, 
      {backgroundColor: colors.backgroundItems, borderColor: colors.border},
      isCompleted && styles.completedContainer
    ]} {...rest}>
      <ThemedView style={styles.header}>
        <ThemedView style={styles.nameSection}>
          <ThemedText style={[styles.name, isCompleted && styles.completedText]}>{name}</ThemedText>
          <ThemedView style={{ height: 3 , width: '65%', backgroundColor: isCompleted ? '#999' : color }} />
        </ThemedView>
        
        <ThemedView style={styles.actionsContainer}>
          {isCompleted && (
            <ThemedView style={styles.statusBadge}>
              <ThemedText style={styles.statusBadgeText}>✓ CONCLUÍDO</ThemedText>
            </ThemedView>
          )}
          
          {onDelete && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation(); // Previne que o toque abra o modal de edição
                onDelete();
              }}
              style={styles.deleteButton}
            >
              <Feather name="trash-2" size={18} color="#dc3545" />
            </TouchableOpacity>
          )}
        </ThemedView>
      </ThemedView>
      <ThemedView>
          <ThemedText>IG: {ig}</ThemedText>
        <ThemedView style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <ThemedText>DPP: {dpp}</ThemedText>
          <ThemedText>GPA: {gpa ? gpa : "G2, A1, P1"}</ThemedText>
        </ThemedView>
        <ThemedView style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <ThemedText>Atenção: {assistancePeriod}</ThemedText>
        </ThemedView>
      </ThemedView>
    </TouchableOpacity>
  )
}

export const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderRadius: 15,
    gap: 15,
  }, 
  name: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  completedContainer: {
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameSection: {
    flex: 1,
  },
  completedText: {
    color: '#666',
    textDecorationLine: 'line-through',
  },
  statusBadge: {
    backgroundColor: '#28a745',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
})