import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Button } from "../../components/button";
import InputText from "../../components/input";
import { ThemedText, ThemedView, ThemeIndicator } from "../../components/themed-components";
import { useThemeColors } from "../../hooks/use-color-scheme";

export default function ConfigScreen() {
  const colors = useThemeColors();
  const [email, setEmail] = useState('');
  const [nome, setNome] = useState('');

  const handleSave = () => {
    alert('Configurações salvas!');
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText style={styles.title}>Configurações</ThemedText>
        
        <ThemeIndicator />
        
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Informações Pessoais</ThemedText>
          
          <InputText 
            title="Nome:" 
            value={nome}
            onChangeText={setNome}
          />
          
          <InputText 
            title="Email:" 
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Aparência</ThemedText>
          
          <View style={[styles.colorCard, { borderColor: colors.border }]}>
            <ThemedText style={styles.cardTitle}>Tema do Sistema</ThemedText>
            <ThemedText style={styles.cardDescription}>
              O app se adapta automaticamente ao tema claro/escuro do seu dispositivo
            </ThemedText>
            
            <View style={styles.colorPreview}>
              <View style={[styles.colorSample, { backgroundColor: colors.primary }]} />
              <View style={[styles.colorSample, { backgroundColor: colors.secondary }]} />
              <View style={[styles.colorSample, { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border }]} />
            </View>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Button title="Salvar Configurações" type="primary" onPress={handleSave} />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginVertical: 15,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  colorCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  cardDescription: {
    fontSize: 14,
    opacity: 0.8,
    lineHeight: 20,
  },
  colorPreview: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  colorSample: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  buttonContainer: {
    marginTop: 30,
    marginBottom: 20,
  },
});
