import { Feather } from "@expo/vector-icons";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeColors } from "../hooks/use-color-scheme";
import { Button } from "./button";
import { ColorPicker } from "./ColorPicker";
import Input from "./input";
import { ThemedText } from "./themed-components";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const MODAL_HEIGHT = SCREEN_HEIGHT * 0.8;

interface Patient {
  id?: string;
  name: string;
  surname?: string;
  birthDate?: string;
  phone?: string;
  parity?: string;
  EDD: string;
  assistanceDaysBeforeEDD: number;
  assistanceDaysAfterEDD: number;
  observations?: string;
  color?: string;
}

interface PatientModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (patient: Patient) => void;
  patient?: Patient | null;
  mode: "create" | "edit";
  loading?: boolean;
}

export function PatientModal({
  visible,
  onClose,
  onSave,
  patient,
  mode,
  loading = false,
}: PatientModalProps) {
  const colors = useThemeColors();
  const translateY = useSharedValue(MODAL_HEIGHT);
  const opacity = useSharedValue(0);

  const [formData, setFormData] = useState<Patient>({
    name: "",
    surname: "",
    birthDate: "",
    phone: "",
    parity: "",
    EDD: "",
    assistanceDaysBeforeEDD: 15,
    assistanceDaysAfterEDD: 7,
    observations: "",
    color: "#e74c3c",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (visible) {
      // Reset form when opening
      if (mode === "edit" && patient) {
        setFormData({
          ...patient,
          birthDate: patient.birthDate
            ? format(new Date(patient.birthDate), "dd/MM/yyyy")
            : "",
          EDD: patient.EDD ? format(new Date(patient.EDD), "dd/MM/yyyy") : "",
        });
      } else {
        setFormData({
          name: "",
          surname: "",
          birthDate: "",
          phone: "",
          parity: "",
          EDD: "",
          assistanceDaysBeforeEDD: 15,
          assistanceDaysAfterEDD: 7,
          observations: "",
          color: "#e74c3c",
        });
      }
      setErrors({});

      // Animate in
      opacity.value = withTiming(1, { duration: 200 });
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
      });
    } else {
      // Animate out
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(MODAL_HEIGHT, { duration: 250 });
    }
  }, [visible, patient, mode]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleClose = () => {
    opacity.value = withTiming(0, { duration: 200 });
    translateY.value = withTiming(MODAL_HEIGHT, { duration: 250 }, () => {
      runOnJS(onClose)();
    });
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    }

    if (formData.birthDate && formData.birthDate.trim() && !/^\d{2}\/\d{2}\/\d{4}$/.test(formData.birthDate)) {
      newErrors.birthDate = "Data deve estar no formato DD/MM/AAAA";
    }

    if (!formData.EDD.trim()) {
      newErrors.EDD = "DPP é obrigatória";
    } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(formData.EDD)) {
      newErrors.EDD = "Data deve estar no formato DD/MM/AAAA";
    }

    if (formData.phone && !/^\(\d{2}\)\s\d{4,5}-\d{4}$/.test(formData.phone)) {
      newErrors.phone = "Telefone deve estar no formato (XX) XXXXX-XXXX";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      Alert.alert(
        "Erro de Validação",
        "Por favor, corrija os campos em vermelho."
      );
      return;
    }

    try {
      // Convert dates back to ISO format
      const [dayEDD, monthEDD, yearEDD] = formData.EDD.split("/");
      
      const patientData: Patient = {
        ...formData,
        EDD: new Date(
          Number(yearEDD),
          Number(monthEDD) - 1,
          Number(dayEDD)
        ).toISOString(),
      };

      // Only add birthDate if it was provided
      if (formData.birthDate && formData.birthDate.trim()) {
        const [dayBirth, monthBirth, yearBirth] = formData.birthDate.split("/");
        patientData.birthDate = new Date(
          Number(yearBirth),
          Number(monthBirth) - 1,
          Number(dayBirth)
        ).toISOString();
      }

      if (mode === "edit" && patient?.id) {
        patientData.id = patient.id;
      }

      onSave(patientData);
      handleClose();
    } catch (error) {
      Alert.alert("Erro", "Erro ao processar as datas. Verifique o formato.");
    }
  };

  const formatPhone = (text: string): string => {
    const cleaned = text.replace(/\D/g, "");
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 6)
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    if (cleaned.length <= 10)
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(
        6
      )}`;
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(
      7,
      11
    )}`;
  };

  const formatDate = (text: string): string => {
    const cleaned = text.replace(/\D/g, "");
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 4)
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(
      4,
      8
    )}`;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <TouchableOpacity
            style={styles.backdropTouch}
            onPress={handleClose}
            activeOpacity={1}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.modal,
            modalStyle,
            { backgroundColor: colors.background },
          ]}
        >
          <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View
              style={[styles.header, { borderBottomColor: colors.text + "20" }]}
            >
              <ThemedText style={styles.headerTitle}>
                {mode === "create" ? "Nova Paciente" : "Editar Paciente"}
              </ThemedText>
              <TouchableOpacity
                onPress={handleClose}
                style={styles.closeButton}
              >
                <Feather name="x" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={styles.keyboardAvoid}
            >
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                {/* Nome da Gestante */}
                <View style={styles.section}>
                  <ThemedText style={styles.label}>Nome da Gestante</ThemedText>
                  <Input
                    placeholder="Nome"
                    value={formData.name}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, name: text }))
                    }
                    error={errors.name}
                  />
                  <Input
                    placeholder="Sobrenome"
                    value={formData.surname}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, surname: text }))
                    }
                    style={styles.inputSpacing}
                  />
                </View>

                {/* Data de nascimento e Cor */}
                <View style={styles.row}>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>
                      Data de nascimento - gestante (opcional)
                    </ThemedText>
                    <Input
                      placeholder="DD/MM/AAAA"
                      value={formData.birthDate}
                      onChangeText={(text) =>
                        setFormData((prev) => ({
                          ...prev,
                          birthDate: formatDate(text),
                        }))
                      }
                      keyboardType="numeric"
                      maxLength={10}
                      error={errors.birthDate}
                    />
                  </View>
                  <View style={styles.colorSection}>
                    <ThemedText style={styles.label}>Cor</ThemedText>
                    <ColorPicker
                      selectedColor={formData.color || "#e74c3c"}
                      onColorSelect={(color) =>
                        setFormData((prev) => ({ ...prev, color }))
                      }
                    />
                  </View>
                </View>

                {/* Telefone e Paridade */}
                <View style={styles.row}>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>Telefone</ThemedText>
                    <Input
                      placeholder="(XX) XXXXX-XXXX"
                      value={formData.phone}
                      onChangeText={(text) =>
                        setFormData((prev) => ({
                          ...prev,
                          phone: formatPhone(text),
                        }))
                      }
                      keyboardType="phone-pad"
                      maxLength={15}
                      error={errors.phone}
                    />
                  </View>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>Paridade</ThemedText>
                    <Input
                      placeholder="G1, P0, A0"
                      value={formData.parity}
                      onChangeText={(text) =>
                        setFormData((prev) => ({ ...prev, parity: text }))
                      }
                    />
                  </View>
                </View>

                {/* Data da DPP/DP e DPP */}
                <View style={styles.row}>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>Data da DPP/DP</ThemedText>
                    <Input
                      placeholder="DD/MM/AAAA"
                      value={formData.EDD}
                      onChangeText={(text) =>
                        setFormData((prev) => ({
                          ...prev,
                          EDD: formatDate(text),
                        }))
                      }
                      keyboardType="numeric"
                      maxLength={10}
                      error={errors.EDD}
                    />
                  </View>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>DPP:</ThemedText>
                    <View style={styles.dppDisplay}>
                      <ThemedText style={styles.dppText}>
                        {formData.EDD || "01/01/2025"}
                      </ThemedText>
                    </View>
                  </View>
                </View>

                {/* Dias de assistência */}
                <View style={styles.row}>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>
                      Dias de assistência pré DPP
                    </ThemedText>
                    <Input
                      placeholder="15"
                      value={formData.assistanceDaysBeforeEDD.toString()}
                      onChangeText={(text) =>
                        setFormData((prev) => ({
                          ...prev,
                          assistanceDaysBeforeEDD: parseInt(text) || 0,
                        }))
                      }
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>
                      Dias de assistência pós DPP
                    </ThemedText>
                    <Input
                      placeholder="7"
                      value={formData.assistanceDaysAfterEDD.toString()}
                      onChangeText={(text) =>
                        setFormData((prev) => ({
                          ...prev,
                          assistanceDaysAfterEDD: parseInt(text) || 0,
                        }))
                      }
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                {/* Observações */}
                <View style={styles.section}>
                  <ThemedText style={styles.label}>Observações</ThemedText>
                  <Input
                    placeholder="Observações sobre a gestante..."
                    value={formData.observations}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, observations: text }))
                    }
                    multiline
                    numberOfLines={4}
                    style={styles.textArea}
                  />
                </View>

                {/* Concluir gestação */}
                <View style={styles.section}>
                  <ThemedText style={styles.sectionTitle}>
                    Concluir gestação?
                  </ThemedText>
                </View>
              </ScrollView>

              {/* Footer Buttons */}
              <View
                style={[styles.footer, { backgroundColor: colors.background }]}
              >
                <View style={styles.footerView}>
                  <Button
                    title="Cancelar"
                    onPress={handleClose}
                    type="secondary"
                  />
                </View>
                <View style={styles.footerView}>
                  <Button 
                    title={loading ? "Salvando..." : "Salvar"} 
                    onPress={handleSave} 
                    type="primary" 
                    disabled={loading}
                  />
                </View>
              </View>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  backdropTouch: {
    flex: 1,
  },
  modal: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: MODAL_HEIGHT,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  closeButton: {
    padding: 5,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    color: "#8e44ad",
  },
  row: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 15,
  },
  column: {
    flex: 1,
  },
  colorSection: {
    width: 100,
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
    opacity: 0.8,
  },
  inputSpacing: {
    marginTop: 10,
  },

  dppDisplay: {
    height: 48,
    justifyContent: "center",
    paddingHorizontal: 12,
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  dppText: {
    fontSize: 16,
    fontWeight: "500",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
    width: "100%",
  },
  footerView: {
    width: "50%",
  },
});
