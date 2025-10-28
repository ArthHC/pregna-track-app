import { SimpleLineIcons } from "@expo/vector-icons";
import { StyleSheet, TextInput, TextInputProps } from "react-native";
import { useThemeColors } from "../hooks/use-color-scheme";
import { ThemedView } from "./themed-components";

type Props = TextInputProps & {
  onSubmitEditing: () => void;
};

export default function SearchInput({ onSubmitEditing, ...rest }: Props) {
  const colors = useThemeColors();
  
  return (
    <ThemedView style={styles.container}>
      <SimpleLineIcons name="magnifier" size={20} color={colors.text} style={{ position: 'absolute', left: 20, top: 21 }} />
      <TextInput
        style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.backgroundItems }]}
        {...rest}
        placeholder="Pesquisar"
        placeholderTextColor={colors.text}
        onSubmitEditing={onSubmitEditing}
      />
    </ThemedView>
  );
}

export const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 5,
  },
  input: {
    width: '100%',
    height: 52,
    borderRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 40,
  }
})
