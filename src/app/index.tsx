import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/button";
import InputText from "../components/input";
import { ThemedText, ThemedView } from "../components/themed-components";
import { useThemeColors } from "../hooks/use-color-scheme";
import { useLogin } from "../hooks/useAuth";
import { isValidEmail } from "../utils/validationUtils";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const colors = useThemeColors();

  const loginMutation = useLogin();
  const router = useRouter();

  const validate = (): boolean => {
    const newErrors = { email: "", password: "" };
    let isValid = true;

    if (!email) {
      newErrors.email = "Email é obrigatório";
      isValid = false;
    } else if (!isValidEmail(email)) {
      newErrors.email = "Email inválido";
      isValid = false;
    }

    if (!password) {
      newErrors.password = "Senha é obrigatória";
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = "Senha deve ter pelo menos 6 caracteres";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    try {
      const result = await loginMutation.mutateAsync({
        email: email.trim(),
        password,
      });

      router.replace("/(tabs)/newList");
    } catch (error: any) {
      console.error("Erro no login:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Erro ao fazer login. Tente novamente.";

      Alert.alert("Erro no Login", errorMessage);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <ThemedView style={styles.header}>
            <ThemedText style={styles.title}>PregnaTrack</ThemedText>
            <ThemedText style={styles.subtitle}>
              Controle de Acompanhamento de Partos
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.form}>
            <InputText
              label="Email"
              placeholder="seu@email.com"
              value={email}
              onChangeText={(text: string) => {
                setEmail(text);
                if (errors.email) setErrors({ ...errors, email: "" });
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loginMutation.isPending}
              error={errors.email}
            />

            <InputText
              label="Senha"
              placeholder="••••••"
              autoCapitalize="none"
              value={password}
              onChangeText={(text: string) => {
                setPassword(text);
                if (errors.password) setErrors({ ...errors, password: "" });
              }}
              secureTextEntry={!showPassword}
              rightIcon={
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Feather
                      name={showPassword ? "eye-off" : "eye"}
                      size={20}
                      color={colors.text + "60"}
                    />
                </TouchableOpacity>
              }
              editable={!loginMutation.isPending}
              error={errors.password}
            />

            <TouchableOpacity
              style={[
                styles.loginButton,
                loginMutation.isPending && styles.loginButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.loginButtonText}>Entrar</ThemedText>
              )}
            </TouchableOpacity>

            <Button
              type="secondary"
              title="Criar conta"
              onPress={() => router.navigate('/cadastro')}
              disabled={loginMutation.isPending}
            />

            <TouchableOpacity 
              style={styles.forgotPassword}
              onPress={() => router.navigate('/forgot-password')}
            >
              <ThemedText style={styles.forgotPasswordText}>
                Esqueceu sua senha?
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ThemedView style={styles.footer}>
            <ThemedText style={styles.footerText}>Versão 1.0.0</ThemedText>
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#e91e63",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  form: {
    marginBottom: 32,
  },
  loginButton: {
    backgroundColor: "#e91e63",
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  loginButtonDisabled: {
    backgroundColor: "#f48fb1",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  forgotPassword: {
    alignItems: "center",
    marginTop: 16,
  },
  forgotPasswordText: {
    color: "#e91e63",
    fontSize: 14,
  },
  footer: {
    alignItems: "center",
    marginTop: "auto",
  },
  footerText: {
    color: "#999",
    fontSize: 12,
  },
});
