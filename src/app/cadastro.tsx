import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/button";
import { ButtonWithIcon } from "../components/buttonWithIcon";
import InputText from "../components/input";
import { ThemedText, ThemedView } from "../components/themed-components";
import api from "../services/api";

const patientData = {
  name: "John Doe",
  color: "#3498db",
  dpp: "01-11-2025",
  ig: "33+2",
  gpa: "G2, A1, P1",
};

export default function Index() {
  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const handlePress = async () => {
    const response = await api
      .post("/doctors", {
        nome,
        sobrenome,
        email,
        senha,
      });
    
    if (response.status === 201) {
        // Implementar um modal para sucesso/falha no cadastro. Caso sucesso, ir para o login. Caso falha, mostrar erro.

      alert("Conta criada com sucesso!");
      router.back();
    } else {
      alert("Erro ao criar conta. Tente novamente.");
    }
    
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ThemedView
        style={{
          flex: 1,
          justifyContent: "flex-start",
          alignItems: "center",
          gap: 16,
          padding: 16,
        }}
      >
        <ThemedView style={styles.header}>
          <ButtonWithIcon
            type="transparent"
            iconName="arrow-left"
            onPress={() => router.back()}
            style={{ borderWidth: 0 }}
          />
          <ThemedView style={{ flex: 1, width: "100%", alignItems: "center" }}>
            <ThemedText style={{ fontSize: 32, fontWeight: "bold" }}>
              Crie sua conta!
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <ThemedText>Preencha os campos abaixo para criar sua conta:</ThemedText>
        <InputText title="Nome:" onChangeText={setNome} />
        <InputText title="Sobrenome:" onChangeText={setSobrenome} />
        <InputText title="Email:" onChangeText={setEmail} />
        <InputText title="Senha:" onChangeText={setSenha} />
        <Button title="Criar conta" type="primary" onPress={handlePress} />
      </ThemedView>
    </SafeAreaView>
  );
}

export const styles = StyleSheet.create({
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
