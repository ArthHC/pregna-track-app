import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/button";
import { ThemedText, ThemedView } from "../components/themed-components";
import { useThemeColors } from "../hooks/use-color-scheme";

export default function ForgotPasswordScreen() {
  const colors = useThemeColors();
  const router = useRouter();

  const handleSendEmail = () => {
    const email = "ahcibok@gmail.com";
    const subject = "Solicitação de Redefinição de Senha - PregnaTrack";
    const body = `Olá, me chamo [SEU NOME AQUI].

Solicito a redefinição da minha senha para a conta do PregnaTrack.

Email da minha conta: [INSIRA SEU EMAIL AQUI]
Data da solicitação: ${new Date().toLocaleDateString('pt-BR')}

Agradeço a atenção.`;

    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.canOpenURL(mailtoUrl)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(mailtoUrl);
        } else {
          // Se não conseguir abrir o email, copia o endereço
          Alert.alert(
            "Email não configurado", 
            `Não foi possível abrir o aplicativo de email. Por favor, envie um email manualmente para: ${email}`,
            [
              {
                text: "Copiar email",
                onPress: () => {
                  // Em uma implementação real, você poderia usar o Clipboard
                  Alert.alert("Email copiado", email);
                }
              },
              { text: "OK" }
            ]
          );
        }
      })
      .catch(() => {
        Alert.alert(
          "Erro",
          `Não foi possível abrir o email. Por favor, envie manualmente para: ${email}`
        );
      });
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header com botão voltar */}
        <ThemedView style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => router.back()}
          >
            <Feather name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>Esqueci minha senha</ThemedText>
          <ThemedView style={styles.placeholder} />
        </ThemedView>

        <ScrollView 
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Ícone ilustrativo */}
          <ThemedView style={styles.iconContainer}>
            <Feather name="mail" size={64} color={colors.primary} />
          </ThemedView>

          {/* Título */}
          <ThemedText style={styles.title}>
            Recuperação de senha
          </ThemedText>

          {/* Instruções */}
          <ThemedView style={styles.instructionsContainer}>
            <ThemedText style={styles.instructions}>
              Para redefinir sua senha, envie um email para:
            </ThemedText>
            
            <ThemedView style={[styles.emailBox, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" }]}>
              <ThemedText style={[styles.emailText, { color: colors.primary }]}>
                ahcibok@gmail.com
              </ThemedText>
            </ThemedView>

            <ThemedText style={styles.instructionsDetail}>
              No email:
            </ThemedText>

            <ThemedView style={styles.requirementsList}>
              <ThemedView style={styles.requirementItem}>
                <Feather name="check" size={16} color={colors.primary} />
                <ThemedText style={styles.requirementText}>
                  Utilize o email cadastrado na sua conta
                </ThemedText>
              </ThemedView>
              
              <ThemedView style={styles.requirementItem}>
                <Feather name="check" size={16} color={colors.primary} />
                <ThemedText style={styles.requirementText}>
                  Informe seu nome
                </ThemedText>
              </ThemedView>
              
              <ThemedView style={styles.requirementItem}>
                <Feather name="check" size={16} color={colors.primary} />
                <ThemedText style={styles.requirementText}>
                  A solicitação de redefinição de senha
                </ThemedText>
              </ThemedView>
              
              <ThemedView style={styles.requirementItem}>
                <Feather name="check" size={16} color={colors.primary} />
                <ThemedText style={styles.requirementText}>
                  Uma forma de confirmar sua identidade
                </ThemedText>
              </ThemedView>
            </ThemedView>

            <ThemedText style={styles.responseTime}>
              Tempo de resposta: até 24 horas úteis
            </ThemedText>
          </ThemedView>

          {/* Botões de ação */}
          <ThemedView style={styles.actions}>
            <Button
              title="Enviar email agora"
              type="primary"
              onPress={handleSendEmail}
            />

            <Button
              title="Voltar ao login"
              type="secondary"
              onPress={() => router.back()}
            />
          </ThemedView>

          {/* Aviso adicional */}
          <ThemedView style={[styles.warningContainer, { backgroundColor: colors.text + "05" }]}>
            <Feather name="info" size={20} color={colors.text + "60"} />
            <ThemedText style={[styles.warningText, { color: colors.text + "60" }]}>
              Certifique-se de verificar sua caixa de spam caso não receba resposta no prazo esperado.
            </ThemedText>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  placeholder: {
    width: 32, // Para balancear o layout
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  iconContainer: {
    alignItems: "center",
    marginVertical: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 32,
  },
  instructionsContainer: {
    marginBottom: 40,
  },
  instructions: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 22,
  },
  emailBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
    alignItems: "center",
  },
  emailText: {
    fontSize: 18,
    fontWeight: "600",
  },
  instructionsDetail: {
    fontSize: 16,
    marginBottom: 16,
    fontWeight: "500",
  },
  requirementsList: {
    marginBottom: 24,
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingLeft: 8,
  },
  requirementText: {
    fontSize: 14,
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  responseTime: {
    fontSize: 14,
    fontStyle: "italic",
    textAlign: "center",
    opacity: 0.7,
  },
  actions: {
    marginBottom: 12,
    gap: 12,
  },
  sendEmailButton: {
    marginBottom: 12,
  },
  backToLoginButton: {},
  warningContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    borderRadius: 8,
    gap: 12,
  },
  warningText: {
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
  },
});