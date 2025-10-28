import { StyleSheet, TextInput, TextInputProps, View } from "react-native";
import { useThemeColors } from "../hooks/use-color-scheme";
import { ThemedText, ThemedView } from "./themed-components";

type Props = TextInputProps & {
  title?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
};

export default function InputText({ 
  title, 
  label, 
  error, 
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  ...rest 
}: Props) {
  const colors = useThemeColors();
  
  // Usar title ou label (retrocompatibilidade)
  const labelText = label || title;
  
  return(
    <ThemedView style={styles.container}>
      {labelText && (
        <ThemedText style={[styles.label, { color: colors.text }]}>
          {labelText}
        </ThemedText>
      )}
      
      <View style={styles.inputWrapper}>
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            {leftIcon}
          </View>
        )}
        
        <TextInput 
          style={[
            styles.input, 
            { 
              borderColor: error ? '#f44336' : colors.border,
              backgroundColor: colors.backgroundItems,
              color: colors.text,
            },
            disabled && styles.inputDisabled,
            leftIcon ? { paddingLeft: 44 } : undefined,
            rightIcon ? { paddingRight: 44 } : undefined,
            style
          ].filter(Boolean)} 
          placeholderTextColor="#999"
          editable={!disabled}
          {...rest} 
        />
        
        {rightIcon && (
          <View style={styles.rightIconContainer}>
            {rightIcon}
          </View>
        )}
      </View>
      
      {error && (
        <ThemedText style={styles.errorText}>
          {error}
        </ThemedText>
      )}
    </ThemedView>
  )
}

export const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: "center",
    alignItems: "flex-start",
    marginBottom: 16,
  }, 
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    width: '100%',
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  inputDisabled: {
    opacity: 0.5,
  },
  leftIconContainer: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  rightIconContainer: {
    position: 'absolute',
    right: 12,
    zIndex: 1,
  },
  errorText: {
    color: '#f44336',
    fontSize: 12,
    marginTop: 4,
  },
});