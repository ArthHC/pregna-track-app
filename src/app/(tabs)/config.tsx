import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/button";
import Input from "../../components/input";
import { ThemedText, ThemedView } from "../../components/themed-components";
import { useThemeColors } from "../../hooks/use-color-scheme";
import { useChangePassword, useLogout, useProfile } from "../../hooks/useAuth";

export default function ConfigScreen() {
  const colors = useThemeColors();
  const router = useRouter();

  // Estados dos modais
  const [changePasswordModalVisible, setChangePasswordModalVisible] = useState(false);
  
  // Estados do formulário de senha
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Hooks de autenticação
  const { data: profile } = useProfile();
  const changePasswordMutation = useChangePassword();
  const logoutMutation = useLogout();

  const handleChangePassword = async () => {
    // Validações
    const newErrors: Record<string, string> = {};
    
    if (!currentPassword.trim()) {
      newErrors.currentPassword = 'Senha atual é obrigatória';
    }
    
    if (!newPassword.trim()) {
      newErrors.newPassword = 'Nova senha é obrigatória';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Nova senha deve ter pelo menos 6 caracteres';
    }
    
    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = 'Confirmação de senha é obrigatória';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
      });

      Alert.alert(
        'Sucesso',
        'Senha alterada com sucesso!',
        [
          {
            text: 'OK',
            onPress: () => {
              setChangePasswordModalVisible(false);
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
              setErrors({});
            },
          },
        ]
      );
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      Alert.alert(
        'Erro',
        'Não foi possível alterar a senha. Verifique sua senha atual e tente novamente.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Confirmar Logout',
      'Tem certeza que deseja sair da sua conta?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              await logoutMutation.mutateAsync();
              router.replace('/');
            } catch (error) {
              console.error('Erro ao fazer logout:', error);
              // Mesmo se der erro, vamos limpar e redirecionar
              router.replace('/');
            }
          },
        },
      ]
    );
  };

  const closeChangePasswordModal = () => {
    setChangePasswordModalVisible(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrors({});
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <ThemedView style={styles.header}>
          <ThemedText style={styles.headerTitle}>Configurações</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            Gerencie sua conta e preferências
          </ThemedText>
        </ThemedView>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Informações do Usuário */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Conta</ThemedText>
            
            <View style={[styles.profileCard, { backgroundColor: colors.backgroundItems }]}>
              <View style={styles.profileIcon}>
                <Feather name="user" size={24} color={colors.primary} />
              </View>
              <View style={styles.profileInfo}>
                <ThemedText style={styles.profileName}>
                  {profile ? `${profile.name} ${profile.surname || ''}`.trim() : 'Carregando...'}
                </ThemedText>
                <ThemedText style={styles.profileEmail}>
                  {profile?.email || 'email@exemplo.com'}
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Opções de Configuração */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Segurança</ThemedText>
            
            {/* Alterar Senha */}
            <TouchableOpacity
              style={[styles.configItem, { backgroundColor: colors.backgroundItems }]}
              onPress={() => setChangePasswordModalVisible(true)}
              activeOpacity={0.7}
            >
              <View style={styles.configItemIcon}>
                <Feather name="lock" size={20} color={colors.text} />
              </View>
              <View style={styles.configItemContent}>
                <ThemedText style={styles.configItemTitle}>Alterar Senha</ThemedText>
                <ThemedText style={styles.configItemDescription}>
                  Altere sua senha de acesso
                </ThemedText>
              </View>
              <Feather name="chevron-right" size={20} color={colors.text + '60'} />
            </TouchableOpacity>

            {/* Logout */}
            <TouchableOpacity
              style={[styles.configItem, { backgroundColor: colors.backgroundItems }]}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <View style={styles.configItemIcon}>
                <Feather name="log-out" size={20} color="#e74c3c" />
              </View>
              <View style={styles.configItemContent}>
                <ThemedText style={[styles.configItemTitle, { color: '#e74c3c' }]}>
                  Sair da Conta
                </ThemedText>
                <ThemedText style={styles.configItemDescription}>
                  Fazer logout do aplicativo
                </ThemedText>
              </View>
              <Feather name="chevron-right" size={20} color={colors.text + '60'} />
            </TouchableOpacity>
          </View>

          {/* Informações do App */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Sobre</ThemedText>
            
            <View style={[styles.infoCard, { backgroundColor: colors.backgroundItems }]}>
              <ThemedText style={styles.infoTitle}>Pregna Track</ThemedText>
              <ThemedText style={styles.infoVersion}>Versão 1.0.0</ThemedText>
              <ThemedText style={styles.infoDescription}>
                Aplicativo para acompanhamento de gestantes
              </ThemedText>
            </View>
          </View>
        </ScrollView>

        {/* Modal de Alterar Senha */}
        <Modal
          visible={changePasswordModalVisible}
          transparent
          animationType="fade"
          onRequestClose={closeChangePasswordModal}
        >
          <View style={styles.modalOverlay}>
            <Animated.View
              entering={FadeIn.duration(200)}
              exiting={FadeOut.duration(200)}
              style={[styles.modalContainer, { backgroundColor: colors.background }]}
            >
              {/* Header do Modal */}
              <View style={[styles.modalHeader, { borderBottomColor: colors.text + '20' }]}>
                <ThemedText style={styles.modalTitle}>Alterar Senha</ThemedText>
                <TouchableOpacity onPress={closeChangePasswordModal} style={styles.modalCloseButton}>
                  <Feather name="x" size={20} color={colors.text} />
                </TouchableOpacity>
              </View>

              {/* Conteúdo do Modal */}
              <ScrollView style={styles.modalContent}>
                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>Senha Atual</ThemedText>
                  <Input
                    placeholder="Digite sua senha atual"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry
                    error={errors.currentPassword}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>Nova Senha</ThemedText>
                  <Input
                    placeholder="Digite a nova senha"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                    error={errors.newPassword}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>Confirmar Nova Senha</ThemedText>
                  <Input
                    placeholder="Confirme a nova senha"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    error={errors.confirmPassword}
                  />
                </View>
              </ScrollView>

              {/* Footer do Modal */}
              <View style={[styles.modalFooter, { backgroundColor: colors.background }]}>
                <View style={{ flex: 1 }}>
                  <Button
                    title="Cancelar"
                    onPress={closeChangePasswordModal}
                    type="secondary"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Button
                    title={changePasswordMutation.isPending ? "Alterando..." : "Alterar Senha"}
                    onPress={handleChangePassword}
                    type="primary"
                    disabled={changePasswordMutation.isPending}
                  />
                </View>
              </View>
            </Animated.View>
          </View>
        </Modal>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
  },
  profileIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(233, 30, 99, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 14,
    opacity: 0.7,
  },
  configItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  configItemIcon: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  configItemContent: {
    flex: 1,
  },
  configItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  configItemDescription: {
    fontSize: 14,
    opacity: 0.7,
  },
  infoCard: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  infoVersion: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 14,
    opacity: 0.8,
    textAlign: 'center',
    lineHeight: 20,
  },
  // Estilos do Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    borderRadius: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalContent: {
    padding: 20,
    maxHeight: 300,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
});
