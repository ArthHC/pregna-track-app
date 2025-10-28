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
};


export default function ListItem({id, name, dpp, ig, color, gpa, assistancePeriod, ...rest }: Props) {
  const colors = useThemeColors();

  return (
    <TouchableOpacity style={[styles.container, {backgroundColor: colors.backgroundItems, borderColor: colors.border}]} {...rest}>
      <ThemedView>
        <ThemedText style={styles.name}>{name}</ThemedText>
        <ThemedView style={{ height: 3 , width: '65%', backgroundColor: color }} />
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
})