import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/button";
import Input from "../components/input";
import { ThemedText, ThemedView } from "../components/themed-components";
import { useThemeColors } from "../hooks/use-color-scheme";
import { useRegister } from "../hooks/useAuth";

export default function CadastroScreen() {
  const colors = useThemeColors();
  const registerMutation = useRegister();

  // Estados do formulário
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validação nome
    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Nome deve ter pelo menos 2 caracteres";
    } else if (formData.name.trim().length > 100) {
      newErrors.name = "Nome muito longo (máximo 100 caracteres)";
    }

    // Validação sobrenome (se preenchido)
    if (formData.surname.trim() && formData.surname.trim().length > 100) {
      newErrors.surname = "Sobrenome muito longo (máximo 100 caracteres)";
    }

    // Validação email
    if (!formData.email.trim()) {
      newErrors.email = "Email é obrigatório";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email inválido";
    } else if (formData.email.trim().length > 255) {
      newErrors.email = "Email muito longo (máximo 255 caracteres)";
    }

    // Validação senha
    if (!formData.password.trim()) {
      newErrors.password = "Senha é obrigatória";
    } else if (formData.password.length < 6) {
      newErrors.password = "Senha deve ter pelo menos 6 caracteres";
    } else if (formData.password.length > 100) {
      newErrors.password = "Senha muito longa (máximo 100 caracteres)";
    }

    // Validação confirmação de senha
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Confirmação de senha é obrigatória";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Senhas não coincidem";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const registerData = {
        name: formData.name.trim(),
        surname: formData.surname.trim() || undefined,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      };
      
      // Remove campos undefined para evitar problemas no backend
      const cleanData = Object.fromEntries(
        Object.entries(registerData).filter(([_, value]) => value !== undefined)
      );
      
      console.log("Dados sendo enviados:", cleanData);
      
      await registerMutation.mutateAsync(cleanData as any);

      Alert.alert(
        "Sucesso!",
        "Conta criada com sucesso! Você já pode fazer login.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      console.error("Erro no cadastro:", error);
      console.error("Detalhes do erro:", error.response?.data);
      
      let errorMessage = "Erro ao criar conta. Tente novamente.";
      
      // Tratar erros específicos do backend
      if (error.response?.status === 409) {
        errorMessage = "Este email já está cadastrado.";
      } else if (error.response?.status === 400) {
        const errorDetails = error.response?.data?.message || error.response?.data?.error;
        if (errorDetails) {
          errorMessage = `Dados inválidos: ${errorDetails}`;
        } else {
          errorMessage = "Dados inválidos. Verifique as informações.";
        }
      }

      Alert.alert("Erro", errorMessage, [{ text: "OK" }]);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Limpar erro do campo quando começar a digitar
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <ThemedView style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>Criar Conta</ThemedText>
          <View style={{ width: 40 }} />
        </ThemedView>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.welcomeSection}>
              <View style={styles.iconContainer}>
                <Feather name="user-plus" size={32} color={colors.primary} />
              </View>
              <ThemedText style={styles.subtitle}>
                Preencha os campos abaixo para criar sua conta médica
              </ThemedText>
            </View>

            {/* Nome */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.inputLabel}>Nome *</ThemedText>
              <Input
                placeholder="Digite seu nome"
                value={formData.name}
                onChangeText={(text) => updateFormData("name", text)}
                error={errors.name}
                autoCapitalize="words"
              />
            </View>

            {/* Sobrenome */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.inputLabel}>Sobrenome</ThemedText>
              <Input
                placeholder="Digite seu sobrenome"
                value={formData.surname}
                onChangeText={(text) => updateFormData("surname", text)}
                error={errors.surname}
                autoCapitalize="words"
              />
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.inputLabel}>Email *</ThemedText>
              <Input
                placeholder="Digite seu email"
                value={formData.email}
                onChangeText={(text) => updateFormData("email", text)}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Senha */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.inputLabel}>Senha *</ThemedText>
              <View style={styles.passwordContainer}>
                <Input
                  placeholder="Digite sua senha (mín. 6 caracteres)"
                  value={formData.password}
                  onChangeText={(text) => updateFormData("password", text)}
                  error={errors.password}
                  secureTextEntry={!showPassword}
                  style={styles.passwordInput}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  <Feather
                    name={showPassword ? "eye-off" : "eye"}
                    size={20}
                    color={colors.text + "60"}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirmar Senha */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.inputLabel}>Confirmar Senha *</ThemedText>
              <View style={styles.passwordContainer}>
                <Input
                  placeholder="Confirme sua senha"
                  value={formData.confirmPassword}
                  onChangeText={(text) => updateFormData("confirmPassword", text)}
                  error={errors.confirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  style={styles.passwordInput}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeButton}
                >
                  <Feather
                    name={showConfirmPassword ? "eye-off" : "eye"}
                    size={20}
                    color={colors.text + "60"}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Botão de Cadastrar */}
            <View style={styles.buttonContainer}>
              <Button
                title={registerMutation.isPending ? "Criando conta..." : "Criar Conta"}
                type="primary"
                onPress={handleSubmit}
                disabled={registerMutation.isPending}
              />
              
              {registerMutation.isPending && (
                <View style={styles.loadingContainer}>
                  <ThemedText style={styles.loadingText}>
                    ⏳ Verificando informações e criando sua conta...
                  </ThemedText>
                </View>
              )}
            </View>

            {/* Link para Login */}
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.loginLink}
              disabled={registerMutation.isPending}
            >
              <ThemedText style={styles.loginLinkText}>
                Já tem uma conta?{" "}
                <ThemedText style={[styles.loginLinkText, { color: colors.primary }]}>
                  Faça login
                </ThemedText>
              </ThemedText>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.1)",
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  welcomeSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#007AFF15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.8,
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: "absolute",
    right: 12,
    top: 12,
    padding: 8,
  },
  buttonContainer: {
    marginTop: 20,
    marginBottom: 30,
  },
  loadingContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
  },
  loginLink: {
    alignItems: "center",
    paddingVertical: 15,
  },
  loginLinkText: {
    fontSize: 14,
  },
});
