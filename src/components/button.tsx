import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";
import { useThemeColors } from "../hooks/use-color-scheme";

type Props = TouchableOpacityProps & {
  type: "primary" | "secondary" | "transparent";
  title: string;
};

export function Button({ title, type, ...rest }: Props) {
  const colors = useThemeColors();
  
  const primaryButtonStyle = [
    styles.buttonPrimary,
    { backgroundColor: colors.primary }
  ];
  
  const secondaryButtonStyle = [
    styles.buttonSecondary,
    { 
      backgroundColor: `${colors.primary}10`, // 10% opacity
      borderColor: colors.primary 
    }
  ];
  
  const primaryTextStyle = [
    styles.textPrimary,
    { color: '#FFF' }
  ];
  
  const secondaryTextStyle = [
    styles.textSecondary,
    { color: colors.primary }
  ];

  const transparentButtonStyle = [
    styles.buttonSecondary,
    { backgroundColor: `${colors.primary}10` } // 10% opacity
  ];

  if (type === "primary") {
    return (
      <TouchableOpacity activeOpacity={0.7} style={primaryButtonStyle} {...rest}>
        <Text style={primaryTextStyle}>{title}</Text>
      </TouchableOpacity>
    );
  } else if (type === "secondary") {
    return (
      <TouchableOpacity activeOpacity={0.7} style={secondaryButtonStyle} {...rest}>
        <Text style={secondaryTextStyle}>{title}</Text>
      </TouchableOpacity>
    );
  } else {
    return (
      <TouchableOpacity activeOpacity={0.7} style={transparentButtonStyle} {...rest}>
        <Text style={secondaryTextStyle}>{title}</Text>
      </TouchableOpacity>
    );
  }
}

export const styles = StyleSheet.create({
  buttonPrimary: {
    width: "100%",
    padding: 10,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  textPrimary: {
    fontSize: 18,
    fontWeight: "bold",
  },
  buttonSecondary: {
    width: "100%",
    borderWidth: 1,
    padding: 10,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  textSecondary: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
