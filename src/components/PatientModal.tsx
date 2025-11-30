import { Feather } from "@expo/vector-icons";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  Keyboard,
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
const MODAL_HEIGHT = SCREEN_HEIGHT * 0.85;

interface Patient {
  id?: string;
  name: string;
  babyName?: string;
  birthDate?: string;
  phone?: string;
  parity?: string;
  EDD: string;
  assistanceDaysBeforeEDD: number;
  assistanceDaysAfterEDD: number;
  observation?: string;
  observations?: string; // Para compatibilidade com backend
  color?: string;
  status?: 'active' | 'completed';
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
    babyName: "",
    birthDate: "",
    phone: "",
    parity: "",
    EDD: "",
    assistanceDaysBeforeEDD: 21,
    assistanceDaysAfterEDD: 7,
    observation: "",
    color: "#e74c3c",
    status: "active",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDPPModal, setShowDPPModal] = useState(false);
  const [showLMPModal, setShowLMPModal] = useState(false);
  const [lastMenstrualPeriod, setLastMenstrualPeriod] = useState("");
  const [isDirectDPPMode, setIsDirectDPPMode] = useState(false);
  const [modalKey, setModalKey] = useState(0); // Force re-render
  const [isBeforeEDDNegative, setIsBeforeEDDNegative] = useState(false);
  const [isAfterEDDNegative, setIsAfterEDDNegative] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    console.log("PatientModal state changed:", {
      showDPPModal,
      showLMPModal,
      modalKey,
      isDirectDPPMode
    });
  }, [showDPPModal, showLMPModal, modalKey, isDirectDPPMode]);

  // Keyboard listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (event) => {
        setIsKeyboardVisible(true);
        setKeyboardHeight(event.endCoordinates.height);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setIsKeyboardVisible(false);
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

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
          observation: patient.observation || patient.observations || "", // Tenta os dois campos
          status: (patient as any).pregnancyStatus === 'Concluído' ? 'completed' : 'active',
        });
        // Configurar toggles baseados nos valores existentes
        setIsBeforeEDDNegative(patient.assistanceDaysBeforeEDD < 0);
        setIsAfterEDDNegative(patient.assistanceDaysAfterEDD < 0);
      } else {
        setFormData({
          name: "",
          babyName: "",
          birthDate: "",
          phone: "",
          parity: "",
          EDD: "",
          assistanceDaysBeforeEDD: 21,
          assistanceDaysAfterEDD: 7,
          observation: "",
          color: "#e74c3c",
          status: "active",
        });
        // Reset toggles para novo paciente
        setIsBeforeEDDNegative(false);
        setIsAfterEDDNegative(false);
      }
      setErrors({});
      setIsDirectDPPMode(false);
      setShowDPPModal(false);
      setShowLMPModal(false);
      setLastMenstrualPeriod("");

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

  const modalStyle = useAnimatedStyle(() => {
    let adjustedHeight = MODAL_HEIGHT;
    
    if (Platform.OS === 'android' && isKeyboardVisible) {
      // No Android, reduzir a altura do modal quando teclado está aberto
      adjustedHeight = Math.min(MODAL_HEIGHT, SCREEN_HEIGHT - keyboardHeight - 20);
    }
    
    return {
      transform: [{ translateY: translateY.value }],
      height: adjustedHeight,
    };
  });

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

  // Função para calcular DPP usando a Regra de Naegele
  const calculateDPPFromLMP = (lmpDate: string): string => {
    try {
      const [day, month, year] = lmpDate.split("/");
      const lmp = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      
      // Regra de Naegele: DPP = DUM + 280 dias (40 semanas)
      const dpp = new Date(lmp);
      dpp.setDate(dpp.getDate() + 280);
      
      return format(dpp, "dd/MM/yyyy");
    } catch (error) {
      return "";
    }
  };

  const handleDPPSelection = (method: 'direct' | 'calculate') => {
    console.log("handleDPPSelection called with method:", method); // Debug
    setShowDPPModal(false);
    setModalKey(prev => prev + 1); // Force re-render
    
    setTimeout(() => {
      if (method === 'calculate') {
        // Abre modal para cálculo pela DUM
        setShowLMPModal(true);
        setLastMenstrualPeriod("");
      } else {
        // Permite inserção direta
        setIsDirectDPPMode(true);
      }
    }, 300); // Delay para evitar conflitos
  };

  const handleLMPCalculation = () => {
    if (lastMenstrualPeriod && /^\d{2}\/\d{2}\/\d{4}$/.test(lastMenstrualPeriod)) {
      const calculatedDPP = calculateDPPFromLMP(lastMenstrualPeriod);
      setFormData(prev => ({ ...prev, EDD: calculatedDPP }));
      setShowLMPModal(false);
      setLastMenstrualPeriod("");
    }
  };

  return (
    <>
      {showDPPModal && console.log("showDPPModal is true, rendering DPP modal")}
      
      {/* Renderizar modais DPP separadamente */}
      {showDPPModal ? (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={() => {
            console.log("Modal DPP close requested");
            setShowDPPModal(false);
          }}
          presentationStyle="fullScreen"
        >
          <View style={[styles.dppModalContainer, { backgroundColor: "rgba(0,0,0,0.8)" }]}>
            <View style={[styles.dppModalContent, { backgroundColor: colors.background }]}>
              <View style={styles.dppModalHeader}>
                <ThemedText style={styles.dppModalTitle}>
                  Como deseja inserir a DPP?
                </ThemedText>
                <TouchableOpacity
                  onPress={() => {
                    console.log("DPP modal close button pressed");
                    setShowDPPModal(false);
                  }}
                  style={styles.dppModalClose}
                >
                  <Feather name="x" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

              <View style={styles.dppModalBody}>
                <TouchableOpacity
                  style={[styles.dppOptionButton, { borderColor: colors.primary }]}
                  onPress={() => {
                    console.log("Direct DPP option selected");
                    handleDPPSelection('direct');
                  }}
                >
                  <View style={styles.dppOptionContent}>
                    <Feather name="calendar" size={24} color={colors.primary} />
                    <View style={styles.dppOptionText}>
                      <ThemedText style={styles.dppOptionTitle}>
                        Inserir DPP Diretamente
                      </ThemedText>
                      <ThemedText style={styles.dppOptionDescription}>
                        Informe diretamente a data provável do parto (DPP)
                      </ThemedText>
                    </View>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.dppOptionButton, { borderColor: colors.primary }]}
                  onPress={() => {
                    console.log("Calculate DPP option selected");
                    handleDPPSelection('calculate');
                  }}
                >
                  <View style={styles.dppOptionContent}>
                    <Feather name="clock" size={24} color={colors.primary} />
                    <View style={styles.dppOptionText}>
                      <ThemedText style={styles.dppOptionTitle}>
                        Calcular pela DUM
                      </ThemedText>
                      <ThemedText style={styles.dppOptionDescription}>
                        Calcular DPP automaticamente pela DUM (Regra de Naegele)
                      </ThemedText>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      ) : showLMPModal ? (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={() => {
            console.log("Modal LMP close requested");
            setShowLMPModal(false);
          }}
          presentationStyle="fullScreen"
        >
          <View style={[styles.dppModalContainer, { backgroundColor: "rgba(0,0,0,0.8)" }]}>
            <View style={[styles.lmpModalContent, { backgroundColor: colors.background }]}>
              <View style={styles.dppModalHeader}>
                <ThemedText style={styles.dppModalTitle}>
                  Calcular DPP pela DUM
                </ThemedText>
                <TouchableOpacity
                  onPress={() => setShowLMPModal(false)}
                  style={styles.dppModalClose}
                >
                  <Feather name="x" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

              <View style={styles.dppModalBody}>
                <View style={styles.lumSection}>
                  <ThemedText style={styles.lumLabel}>
                    Data da Última Menstruação (DUM):
                  </ThemedText>
                  <Input
                    placeholder="DD/MM/AAAA"
                    value={lastMenstrualPeriod}
                    onChangeText={(text) => setLastMenstrualPeriod(formatDate(text))}
                    keyboardType="numeric"
                    maxLength={10}
                  />
                  <ThemedText style={styles.lumNote}>
                    A DPP será calculada automaticamente adicionando 280 dias à DUM (Regra de Naegele)
                  </ThemedText>
                </View>

                <View style={styles.lmpModalButtons}>
                  <TouchableOpacity
                    style={[styles.lmpCancelButton, { borderColor: colors.text + "40" }]}
                    onPress={() => setShowLMPModal(false)}
                  >
                    <ThemedText style={[styles.lmpCancelButtonText, { color: colors.text }]}>
                      Cancelar
                    </ThemedText>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.lmpCalculateButton,
                      { backgroundColor: colors.primary },
                      (!lastMenstrualPeriod || !/^\d{2}\/\d{2}\/\d{4}$/.test(lastMenstrualPeriod)) && styles.lmpButtonDisabled
                    ]}
                    onPress={handleLMPCalculation}
                    disabled={!lastMenstrualPeriod || !/^\d{2}\/\d{2}\/\d{4}$/.test(lastMenstrualPeriod)}
                  >
                    <ThemedText style={styles.lmpCalculateButtonText}>
                      Calcular DPP
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      ) : visible ? (
        /* Modal Principal de Paciente */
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

            <View style={styles.modalBody}>
              <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={styles.keyboardAvoidContainer}
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
              >
                <ScrollView
                  style={styles.scrollView}
                  contentContainerStyle={[
                    styles.scrollContent,
                    Platform.OS === 'android' && isKeyboardVisible && { 
                      paddingBottom: 40 
                    }
                  ]}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                  bounces={false}
                  automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
                >
                  {/* Nome da Gestante */}
                <View style={styles.section}>
                  <ThemedText style={styles.label}>Nome Completo da Gestante*</ThemedText>
                  <Input
                    placeholder="Nome completo"
                    value={formData.name}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, name: text }))
                    }
                    error={errors.name}
                  />
                </View>

                {/* Data de nascimento e Cor */}
                <View style={styles.row}>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>
                      Data de nascimento - gestante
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

                {/* Nome do Bebê */}
                <View style={styles.column}>
                  <ThemedText style={styles.label}>Nome do Bebê</ThemedText>
                  <Input
                    placeholder="Nome do bebê"
                    value={formData.babyName}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, babyName: text }))
                    }
                  />
                </View>

                {/* Data da DPP */}
                <View style={styles.row}>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>Data da DPP*</ThemedText>
                    
                    {isDirectDPPMode || formData.EDD ? (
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
                    ) : (
                      <TouchableOpacity
                        style={[styles.dppInputContainer, { backgroundColor: colors.background, borderColor: colors.text + "90" }]}
                        onPress={() => {
                          console.log("DPP TouchableOpacity pressed"); // Debug
                          setModalKey(prev => prev + 1);
                          setTimeout(() => {
                            setShowDPPModal(true);
                          }, 100);
                        }}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel="Clique para inserir DPP"
                      >
                        <View style={styles.dppInputContent}>
                          <ThemedText style={styles.dppInputPlaceholder}>
                            Clique para inserir DPP
                          </ThemedText>
                          <Feather 
                            name="calendar" 
                            size={20} 
                            color={colors.text + "60"} 
                            style={{ position: 'absolute', right: 0 }}
                          />
                        </View>
                      </TouchableOpacity>
                    )}
                    
                    {/* Botão para alterar método - abaixo do campo */}
                    {(formData.EDD || isDirectDPPMode) && (
                      <TouchableOpacity
                        onPress={() => {
                          console.log("Alterar método pressed"); // Debug
                          setModalKey(prev => prev + 1);
                          setTimeout(() => {
                            setShowDPPModal(true);
                            setIsDirectDPPMode(false);
                            setFormData(prev => ({ ...prev, EDD: "" }));
                          }, 100);
                        }}
                        style={styles.changeMethodButtonBelow}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel="Alterar método de cálculo"
                      >
                        <Feather name="refresh-cw" size={14} color={colors.primary} />
                        <ThemedText style={[styles.changeMethodText, { color: colors.primary }]}>
                          Alterar método de cálculo
                        </ThemedText>
                      </TouchableOpacity>
                    )}
                    
                    {errors.EDD && !isDirectDPPMode && (
                      <ThemedText style={styles.errorText}>
                        {errors.EDD}
                      </ThemedText>
                    )}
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
                      Dias de assistência pré DPP*
                    </ThemedText>
                    
                    <View style={styles.inputWithToggle}>
                      <View style={{ flex: 1 }}>
                        <Input
                          placeholder="21"
                          value={Math.abs(formData.assistanceDaysBeforeEDD).toString()}
                          onChangeText={(text) => {
                            if (text === "") {
                              setFormData((prev) => ({
                                ...prev,
                                assistanceDaysBeforeEDD: 0,
                              }));
                              return;
                            }
                            
                            const value = parseInt(text, 10);
                            if (!isNaN(value) && value >= 0) {
                              const finalValue = isBeforeEDDNegative ? -value : value;
                              setFormData((prev) => ({
                                ...prev,
                                assistanceDaysBeforeEDD: finalValue,
                              }));
                            }
                          }}
                          keyboardType="numeric"
                          style={styles.inputWithToggleInput}
                        />
                      </View>
                      <View>
                        <TouchableOpacity
                          style={[
                            styles.negativeToggle,
                            isBeforeEDDNegative && styles.negativeToggleActive,
                            { borderColor: colors.primary, backgroundColor: isBeforeEDDNegative ? colors.primary : 'transparent' }
                          ]}
                          onPress={() => {
                            setIsBeforeEDDNegative(!isBeforeEDDNegative);
                            // Atualizar o valor com o novo sinal
                            const currentValue = Math.abs(formData.assistanceDaysBeforeEDD);
                            const newValue = !isBeforeEDDNegative ? -currentValue : currentValue;
                            setFormData((prev) => ({
                              ...prev,
                              assistanceDaysBeforeEDD: newValue,
                            }));
                          }}
                        >
                          <ThemedText style={[
                            styles.negativeToggleText,
                            { color: isBeforeEDDNegative ? '#fff' : colors.primary }
                          ]}>
                            -/+
                          </ThemedText>
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    <ThemedText style={styles.helpText}>
                      {isBeforeEDDNegative ? 'Valor negativo: após a DPP' : 'Valor positivo: antes da DPP'}
                    </ThemedText>
                  </View>
                  <View style={styles.column}>
                    <ThemedText style={styles.label}>
                      Dias de assistência pós DPP*
                    </ThemedText>
                    
                    <View style={styles.inputWithToggle}>
                      <View style={{ flex: 1 }}>
                        <Input
                          placeholder="7"
                          value={Math.abs(formData.assistanceDaysAfterEDD).toString()}
                          onChangeText={(text) => {
                            if (text === "") {
                              setFormData((prev) => ({
                                ...prev,
                                assistanceDaysAfterEDD: 0,
                              }));
                              return;
                            }
                            
                            const value = parseInt(text, 10);
                            if (!isNaN(value) && value >= 0) {
                              const finalValue = isAfterEDDNegative ? -value : value;
                              setFormData((prev) => ({
                                ...prev,
                                assistanceDaysAfterEDD: finalValue,
                              }));
                            }
                          }}
                          keyboardType="numeric"
                          style={styles.inputWithToggleInput}
                        />
                      </View>
                      <View>
                        <TouchableOpacity
                          style={[
                            styles.negativeToggle,
                            isAfterEDDNegative && styles.negativeToggleActive,
                            { borderColor: colors.primary, backgroundColor: isAfterEDDNegative ? colors.primary : 'transparent' }
                          ]}
                          onPress={() => {
                            setIsAfterEDDNegative(!isAfterEDDNegative);
                            // Atualizar o valor com o novo sinal
                            const currentValue = Math.abs(formData.assistanceDaysAfterEDD);
                            const newValue = !isAfterEDDNegative ? -currentValue : currentValue;
                            setFormData((prev) => ({
                              ...prev,
                              assistanceDaysAfterEDD: newValue,
                            }));
                          }}
                        >
                          <ThemedText style={[
                            styles.negativeToggleText,
                            { color: isAfterEDDNegative ? '#fff' : colors.primary }
                          ]}>
                            -/+
                          </ThemedText>
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    <ThemedText style={styles.helpText}>
                      {isAfterEDDNegative ? 'Valor negativo: antes da DPP' : 'Valor positivo: após a DPP'}
                    </ThemedText>
                  </View>
                </View>

                {/* Observações */}
                <View style={styles.section}>
                  <ThemedText style={styles.label}>Observações</ThemedText>
                  <Input
                    placeholder="Observações sobre a gestante..."
                    value={formData.observation}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, observation: text }))
                    }
                    multiline
                    numberOfLines={6}
                    style={styles.textArea}
                  />
                </View>

                {/* Status da Gestação */}
                <View style={styles.section}>
                  <ThemedText style={styles.sectionTitle}>Status da Gestação</ThemedText>
                  
                  <TouchableOpacity
                    style={[
                      styles.statusOption,
                      formData.status === 'active' && styles.statusOptionActive,
                      { borderColor: formData.status === 'active' ? colors.primary : colors.text + "20" }
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, status: 'active' }))}
                  >
                    <View style={styles.statusOptionContent}>
                      <View style={[
                        styles.statusRadio,
                        formData.status === 'active' && [styles.statusRadioActive, { backgroundColor: colors.primary }]
                      ]} />
                      <View style={styles.statusTextContainer}>
                        <ThemedText style={styles.statusTitle}>Em Acompanhamento</ThemedText>
                        <ThemedText style={styles.statusDescription}>
                          Gestação ativa, acompanhamento em andamento
                        </ThemedText>
                      </View>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.statusOption,
                      formData.status === 'completed' && styles.statusOptionActive,
                      { borderColor: formData.status === 'completed' ? colors.primary : colors.text + "20" }
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, status: 'completed' }))}
                  >
                    <View style={styles.statusOptionContent}>
                      <View style={[
                        styles.statusRadio,
                        formData.status === 'completed' && [styles.statusRadioActive, { backgroundColor: colors.primary }]
                      ]} />
                      <View style={styles.statusTextContainer}>
                        <ThemedText style={styles.statusTitle}>Concluída</ThemedText>
                        <ThemedText style={styles.statusDescription}>
                          Gestação finalizada, acompanhamento concluído
                        </ThemedText>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Aviso sobre conclusão automática */}
                  <View style={[styles.autoCompleteNotice, { backgroundColor: colors.primary + "10", borderLeftColor: colors.primary }]}>
                    <Feather name="info" size={16} color={colors.primary} />
                    <ThemedText style={[styles.autoCompleteText, { color: colors.primary }]}>
                      {formData.EDD && typeof formData.assistanceDaysAfterEDD === 'number' ? (
                        formData.assistanceDaysAfterEDD >= 0 
                          ? `O acompanhamento será concluído automaticamente ${formData.assistanceDaysAfterEDD} dias após a DPP (${formData.EDD}).`
                          : `O acompanhamento será concluído ${Math.abs(formData.assistanceDaysAfterEDD)} dias antes da DPP (${formData.EDD}) para casos de parto prematuro.`
                      ) : (
                        "O acompanhamento será concluído automaticamente após o término do período. Use valores negativos para partos prematuros."
                      )}
                    </ThemedText>
                  </View>
                </View>
              </ScrollView>
              </KeyboardAvoidingView>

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
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
        </Modal>
      ) : null}
    </>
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
  modalBody: {
    flex: 1,
  },
  keyboardAvoidContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 20, // Removido o espaço extra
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
    gap: 10,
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

  helpText: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
    fontStyle: "italic",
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
    height: 150,
    textAlignVertical: "top",
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  footerView: {
    width: "50%",
  },
  // Estilos para o campo DPP clicável
  dppInputContainer: {
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.2)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 50,
  },
  dppInputContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dppInputText: {
    fontSize: 16,
    color: "#000",
  },
  dppInputPlaceholder: {
    color: "#999",
    fontStyle: "italic",
  },
  errorText: {
    color: "#e74c3c",
    fontSize: 14,
    marginTop: 5,
  },
  // Estilos para o modal de seleção DPP
  dppModalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 20,
    zIndex: 9999,
  },
  dppModalContent: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 20,
    zIndex: 10000,
  },
  dppModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  dppModalTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  dppModalClose: {
    padding: 5,
  },
  dppModalBody: {
    padding: 20,
  },
  dppOptionButton: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  dppOptionContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  dppOptionText: {
    marginLeft: 15,
    flex: 1,
  },
  dppOptionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  dppOptionDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  // Estilos para seção de cálculo DUM
  lumSection: {
    marginTop: 10,
    padding: 15,
    backgroundColor: "rgba(0,0,0,0.03)",
    borderRadius: 12,
  },
  lumLabel: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 10,
  },
  lumInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  lumInput: {
    flex: 1,
  },
  calculateButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  calculateButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  lumNote: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 10,
    fontStyle: "italic",
    textAlign: "center",
  },
  // Estilos para o modal de cálculo DUM
  lmpModalContent: {
    width: "100%",
    maxWidth: 350,
    borderRadius: 16,
    padding: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 20,
    zIndex: 10000,
  },
  lmpModalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  lmpCancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
  },
  lmpCancelButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  lmpCalculateButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  lmpCalculateButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  lmpButtonDisabled: {
    opacity: 0.5,
  },
  // Estilos para controle do método DPP
  changeMethodButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  changeMethodButtonBelow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 1,
    marginTop: 1,
    alignSelf: "flex-start",
    backgroundColor: "transparent",
  },
  changeMethodText: {
    fontSize: 12,
    fontWeight: "500",
  },
  // Estilos para seção de status
  statusOption: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  statusOptionActive: {
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  statusOptionContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#ccc",
    marginRight: 12,
  },
  statusRadioActive: {
    borderColor: "transparent",
  },
  statusTextContainer: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 18,
  },
  autoCompleteNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    marginTop: 8,
    gap: 8,
  },
  autoCompleteText: {
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
  },
  inputWithToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inputWithToggleInput: {
    flex: 1,
  },
  negativeToggle: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    minWidth: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  negativeToggleActive: {
    // Dynamic styles applied in component
  },
  negativeToggleText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
