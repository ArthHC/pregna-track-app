import React, { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import InputText from '../../components/input';
import { ThemedText, ThemedView } from '../../components/themed-components';

/**
 * EXEMPLOS DE USO DO COMPONENTE INPUT
 * 
 * Demonstra todas as variações possíveis do componente InputText
 */
export default function InputExamples() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [search, setSearch] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.container}>
        <ThemedText style={styles.title}>Exemplos de Input</ThemedText>

        {/* Input Básico */}
        <ThemedText style={styles.sectionTitle}>1. Input Básico</ThemedText>
        <InputText
          label="Nome"
          placeholder="Digite seu nome"
          value={email}
          onChangeText={setEmail}
        />

        {/* Input com Erro */}
        <ThemedText style={styles.sectionTitle}>2. Input com Erro</ThemedText>
        <InputText
          label="Email"
          placeholder="seu@email.com"
          value={email}
          onChangeText={setEmail}
          error="Email inválido"
          keyboardType="email-address"
        />

        {/* Input de Senha */}
        <ThemedText style={styles.sectionTitle}>3. Input de Senha</ThemedText>
        <InputText
          label="Senha"
          placeholder="••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          rightIcon={
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <ThemedText>{showPassword ? '👁️' : '👁️‍🗨️'}</ThemedText>
            </TouchableOpacity>
          }
        />

        {/* Input com Ícone à Esquerda */}
        <ThemedText style={styles.sectionTitle}>4. Input com Ícone Esquerdo</ThemedText>
        <InputText
          label="Telefone"
          placeholder="(00) 00000-0000"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          leftIcon={<ThemedText>📱</ThemedText>}
        />

        {/* Input de Busca */}
        <ThemedText style={styles.sectionTitle}>5. Input de Busca</ThemedText>
        <InputText
          placeholder="Buscar pacientes..."
          value={search}
          onChangeText={setSearch}
          leftIcon={<ThemedText>🔍</ThemedText>}
          rightIcon={
            search ? (
              <TouchableOpacity onPress={() => setSearch('')}>
                <ThemedText>✕</ThemedText>
              </TouchableOpacity>
            ) : undefined
          }
        />

        {/* Input Desabilitado */}
        <ThemedText style={styles.sectionTitle}>6. Input Desabilitado</ThemedText>
        <InputText
          label="Campo Desabilitado"
          placeholder="Não editável"
          value="Valor fixo"
          disabled={true}
        />

        {/* Input Multiline */}
        <ThemedText style={styles.sectionTitle}>7. Input Multiline (Observações)</ThemedText>
        <InputText
          label="Observações"
          placeholder="Digite suas observações..."
          value={search}
          onChangeText={setSearch}
          multiline
          numberOfLines={4}
          style={{ height: 100, textAlignVertical: 'top' }}
        />

        {/* Sem Label */}
        <ThemedText style={styles.sectionTitle}>8. Sem Label</ThemedText>
        <InputText
          placeholder="Input sem label"
          value={search}
          onChangeText={setSearch}
        />
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
    color: '#666',
  },
});
