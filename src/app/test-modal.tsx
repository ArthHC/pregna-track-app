import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/button';
import { PatientModal } from '../components/PatientModal';
import { ThemedText, ThemedView } from '../components/themed-components';
import { useThemeColors } from '../hooks/use-color-scheme';

export default function TestModalScreen() {
  const colors = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  const samplePatient = {
    id: '1',
    name: 'Maria',
    surname: 'Silva',
    birthDate: '1990-05-15T00:00:00.000Z',
    phone: '(11) 99999-9999',
    address: 'Rua das Flores, 123',
    EDD: '2025-03-15T00:00:00.000Z',
    assistanceDaysBeforeEDD: 15,
    assistanceDaysAfterEDD: 7,
    observations: 'Primeira gestação, sem complicações.',
    color: '#e74c3c',
  };

  const handleCreatePatient = () => {
    setSelectedPatient(null);
    setModalMode('create');
    setModalVisible(true);
  };

  const handleEditPatient = () => {
    setSelectedPatient(samplePatient);
    setModalMode('edit');
    setModalVisible(true);
  };

  const handleSavePatient = (patientData: any) => {
    if (modalMode === 'create') {
      Alert.alert('Sucesso', `Nova paciente criada: ${patientData.name}`);
    } else {
      Alert.alert('Sucesso', `Paciente atualizada: ${patientData.name}`);
    }
    console.log('Dados salvos:', patientData);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.content}>
          <ThemedText style={styles.title}>Teste do Modal de Paciente</ThemedText>
          
          <View style={styles.buttonContainer}>
            <Button
              title="Criar Nova Paciente"
              onPress={handleCreatePatient}
              type="primary"
              style={styles.button}
            />
            
            <Button
              title="Editar Paciente Exemplo"
              onPress={handleEditPatient}
              type="secondary"
              style={styles.button}
            />
          </View>
        </ThemedView>

        <PatientModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onSave={handleSavePatient}
          patient={selectedPatient}
          mode={modalMode}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    gap: 20,
  },
  button: {
    width: '100%',
  },
});