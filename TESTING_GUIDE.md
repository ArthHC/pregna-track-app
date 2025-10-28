# 🧪 Guia de Testes Rápidos - PregnaTrack API Integration

## ⚡ Teste Rápido de Integração

### 1. Verificar se a API está rodando

```bash
# Verifique se a API está disponível em http://localhost:3000
curl http://localhost:3000
```

### 2. Testar Login no Terminal

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@pregnatrack.com",
    "password": "admin123"
  }'
```

**Resposta esperada:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@pregnatrack.com",
    "name": "Admin",
    "surname": null
  }
}
```

---

## 📱 Teste no App React Native

### Opção 1: Usar a Tela de Login Criada

1. Inicie o app:
```bash
npm start
```

2. Navegue para `/login` no app

3. Use as credenciais:
- **Email:** `admin@pregnatrack.com`
- **Senha:** `admin123`

4. Pressione "Entrar"

5. Verifique o console para logs de sucesso/erro

---

### Opção 2: Teste Direto em Componente

Crie um componente de teste:

```typescript
// test/TestAPI.tsx
import React from 'react';
import { View, Button, Text, Alert } from 'react-native';
import { useLogin, useProfile } from '@/hooks/useAuth';
import { usePatients } from '@/hooks/usePatients';

export default function TestAPI() {
  const loginMutation = useLogin();
  const { data: profile } = useProfile();
  const { data: patients } = usePatients();

  const testLogin = async () => {
    try {
      const result = await loginMutation.mutateAsync({
        email: 'admin@pregnatrack.com',
        password: 'admin123'
      });
      Alert.alert('Sucesso!', `Login como: ${result.user.name}`);
      console.log('Login Response:', result);
    } catch (error: any) {
      Alert.alert('Erro', error.message);
      console.error('Login Error:', error);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Button title="Testar Login" onPress={testLogin} />
      
      {profile && (
        <View style={{ marginTop: 20 }}>
          <Text>Logado como: {profile.name}</Text>
          <Text>Email: {profile.email}</Text>
        </View>
      )}

      {patients && (
        <View style={{ marginTop: 20 }}>
          <Text>Pacientes carregadas: {patients.length}</Text>
        </View>
      )}
    </View>
  );
}
```

---

## 🔍 Verificar Configuração

### 1. Verificar Providers

Abra `src/app/_layout.tsx` e confirme:

```typescript
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../config/queryClient';
import { AuthProvider } from '../contexts/AuthContext';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </QueryClientProvider>
  );
}
```

✅ Se está assim, está correto!

---

### 2. Verificar URL da API

Abra `src/services/api.ts` e verifique:

```typescript
const API_URL = __DEV__ 
  ? 'http://localhost:3000'  // ← URL da sua API local
  : 'https://your-production-api.com';
```

⚠️ **Atenção para Android:** Se estiver testando no Android, pode precisar usar:
```typescript
const API_URL = __DEV__ 
  ? 'http://10.0.2.2:3000'  // Android Emulator
  : 'https://your-production-api.com';
```

Ou seu IP local:
```typescript
const API_URL = __DEV__ 
  ? 'http://192.168.1.XXX:3000'  // Seu IP local
  : 'https://your-production-api.com';
```

---

## 📊 Console Logs para Debug

### Ativar Logs de Requisições

Adicione no `src/services/api.ts`:

```typescript
// Adicione este interceptor para debug
api.interceptors.request.use(
  (config) => {
    console.log('🚀 Requisição:', config.method?.toUpperCase(), config.url);
    console.log('📦 Dados:', config.data);
    return config;
  }
);

api.interceptors.response.use(
  (response) => {
    console.log('✅ Resposta:', response.status, response.config.url);
    console.log('📦 Dados:', response.data);
    return response;
  },
  (error) => {
    console.log('❌ Erro:', error.response?.status, error.config?.url);
    console.log('📦 Mensagem:', error.response?.data);
    return Promise.reject(error);
  }
);
```

---

## 🧪 Testes por Funcionalidade

### Teste 1: Autenticação

```typescript
import { useLogin, useProfile, useLogout } from '@/hooks/useAuth';

// Login
const login = useLogin();
await login.mutateAsync({ email: '...', password: '...' });

// Perfil
const { data } = useProfile();
console.log('Perfil:', data);

// Logout
const logout = useLogout();
await logout.mutateAsync();
```

---

### Teste 2: Listar Pacientes

```typescript
import { usePatients } from '@/hooks/usePatients';

const { data, isLoading, error } = usePatients();

console.log('Pacientes:', data);
console.log('Carregando:', isLoading);
console.log('Erro:', error);
```

---

### Teste 3: Criar Paciente

```typescript
import { useCreatePatient } from '@/hooks/usePatients';
import { formatDateForAPI } from '@/utils/dateUtils';

const create = useCreatePatient();

await create.mutateAsync({
  name: 'Teste',
  surname: 'Silva',
  EDD: formatDateForAPI(new Date('2025-12-01')),
  assistanceDaysBeforeEDD: 30,
  assistanceDaysAfterEDD: 15,
  pregnancyStatus: 'Em acompanhamento',
  doctorId: 1,
});
```

---

### Teste 4: Atualizar Paciente

```typescript
import { useUpdatePatient } from '@/hooks/usePatients';

const update = useUpdatePatient();

await update.mutateAsync({
  id: 1,
  data: {
    pregnancyStatus: 'Pós-parto',
  }
});
```

---

### Teste 5: Deletar Paciente

```typescript
import { useDeletePatient } from '@/hooks/usePatients';

const deletePatient = useDeletePatient();

await deletePatient.mutateAsync(1);
```

---

## 🐛 Troubleshooting

### Erro: Network Error

**Possíveis causas:**
1. API não está rodando em `http://localhost:3000`
2. URL incorreta para Android (`10.0.2.2:3000` ou IP local)
3. Firewall bloqueando conexão

**Solução:**
```bash
# Verificar se API está rodando
curl http://localhost:3000

# Para Android Emulator, use:
# http://10.0.2.2:3000

# Para dispositivo físico, use seu IP:
# http://192.168.1.XXX:3000
```

---

### Erro: 401 Unauthorized

**Possível causa:** Token expirado ou inválido

**Solução:**
1. Faça login novamente
2. Verifique se o token está sendo salvo:
```typescript
import * as SecureStore from 'expo-secure-store';

const token = await SecureStore.getItemAsync('authToken');
console.log('Token:', token);
```

---

### Erro: Cannot find module

**Possível causa:** Imports incorretos

**Solução:**
Use o alias `@/` ou caminho correto:
```typescript
// ✅ Correto
import { usePatients } from '@/hooks/usePatients';

// ❌ Errado
import { usePatients } from '../../hooks/usePatients';
```

---

### Erro: QueryClient not found

**Possível causa:** Provider não configurado

**Solução:**
Certifique-se que `_layout.tsx` tem os providers:
```typescript
<QueryClientProvider client={queryClient}>
  <AuthProvider>
    {/* App */}
  </AuthProvider>
</QueryClientProvider>
```

---

## ✅ Checklist de Teste

### Antes de Começar
- [ ] API rodando em `http://localhost:3000`
- [ ] Dependências instaladas (`npm install`)
- [ ] Providers configurados em `_layout.tsx`
- [ ] URL correta em `api.ts`

### Testes de Autenticação
- [ ] Login com credenciais corretas
- [ ] Login com credenciais incorretas (deve falhar)
- [ ] Obter perfil do médico logado
- [ ] Logout limpa token
- [ ] Token é adicionado automaticamente nas requisições

### Testes de Pacientes
- [ ] Listar todas as pacientes
- [ ] Listar pacientes de um médico específico
- [ ] Buscar paciente por ID
- [ ] Criar nova paciente
- [ ] Atualizar paciente existente
- [ ] Deletar paciente

### Testes de Cache
- [ ] Dados persistem entre componentes
- [ ] Pull-to-refresh atualiza dados
- [ ] Cache invalida após mutação

### Testes de UI
- [ ] Loading states funcionam
- [ ] Erros são exibidos
- [ ] Formulários validam corretamente

---

## 📝 Logs Úteis

### Login
```typescript
console.log('🔑 Tentando login...');
console.log('📧 Email:', email);
// Nunca logue a senha!
```

### Requisição
```typescript
console.log('🚀 Enviando requisição:', method, url);
console.log('📦 Payload:', data);
```

### Resposta
```typescript
console.log('✅ Sucesso:', response.status);
console.log('📦 Dados:', response.data);
```

### Erro
```typescript
console.error('❌ Erro:', error.response?.status);
console.error('📦 Mensagem:', error.response?.data);
console.error('🔍 Stack:', error.stack);
```

---

## 🎯 Teste Completo (Passo a Passo)

### 1. Preparar Ambiente
```bash
# Terminal 1: Rodar API
cd path/to/api
npm run start:dev

# Terminal 2: Rodar App
cd path/to/pregna-track
npm start
```

### 2. Abrir App no Simulador/Dispositivo
```bash
# Android
npm run android

# iOS
npm run ios

# Web (para testar rapidamente)
npm run web
```

### 3. Fazer Login
1. Navegar para `/login`
2. Email: `admin@pregnatrack.com`
3. Senha: `admin123`
4. Pressionar "Entrar"
5. Verificar logs no console

### 4. Verificar Dados
1. Navegar para lista de pacientes
2. Verificar se carrega
3. Testar pull-to-refresh
4. Testar busca

### 5. Criar Paciente
1. Pressionar botão "+"
2. Preencher formulário
3. Salvar
4. Verificar se aparece na lista

### 6. Logout
1. Ir para configurações
2. Pressionar "Sair"
3. Verificar se volta para login

---

## 🎉 Se Tudo Funcionou

✅ **Parabéns! A integração está funcionando perfeitamente!**

Você pode agora:
1. Continuar desenvolvendo as telas
2. Adicionar mais funcionalidades
3. Melhorar a UI/UX
4. Adicionar notificações
5. Implementar offline support

---

## 🆘 Precisa de Ajuda?

Consulte os arquivos de documentação:
- `USAGE_GUIDE.md` - Exemplos de uso
- `FRONTEND_DEVELOPMENT_GUIDE.md` - Detalhes da API
- `API_INTEGRATION_README.md` - Visão geral
- `API_INTEGRATION_SUMMARY.md` - Resumo completo

---

**Última atualização:** 22/10/2025  
**Status:** ✅ Pronto para testes
