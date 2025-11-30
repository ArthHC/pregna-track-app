# 🚀 API Integration - PregnaTrack

## ✅ O que foi implementado

### 📦 Estrutura de Serviços

```
src/
├── services/
│   ├── api.ts                 ✅ Configuração Axios com interceptors
│   ├── authService.ts         ✅ Serviços de autenticação (login, logout, profile, etc)
│   ├── doctorsService.ts      ✅ CRUD completo de médicos
│   └── patientsService.ts     ✅ CRUD completo de pacientes
│
├── hooks/
│   ├── useAuth.ts            ✅ Hooks de autenticação com React Query
│   ├── useDoctors.ts         ✅ Hooks para gerenciar médicos
│   └── usePatients.ts        ✅ Hooks para gerenciar pacientes (+ filtros)
│
├── utils/
│   ├── dateUtils.ts          ✅ 15 funções utilitárias para datas
│   └── validationUtils.ts    ✅ Validações e regras de formulário
│
├── config/
│   └── queryClient.ts        ✅ Configuração React Query
│
├── contexts/
│   └── AuthContext.tsx       ✅ Context para autenticação
│
├── constants/
│   └── api.ts               ✅ Constantes e configurações
│
└── app/
    ├── _layout.tsx          ✅ Configurado com providers
    └── login.tsx            ✅ Tela de login funcional
```

---

## 📚 Documentação

- **FRONTEND_DEVELOPMENT_GUIDE.md** - Manual completo da API
- **REACT_NATIVE_EXAMPLES.md** - Exemplos de código
- **USAGE_GUIDE.md** - ⭐ Guia de uso com exemplos práticos
- **API_INTEGRATION_README.md** - Este arquivo

---

## 🔧 Dependências Instaladas

```json
{
  "axios": "^1.7.9",
  "@tanstack/react-query": "^5.64.2",
  "expo-secure-store": "^14.1.0",
  "react-hook-form": "^7.54.2",
  "date-fns": "^4.1.0"
}
```

---

## 🎯 Funcionalidades Principais

### 🔐 Autenticação
- ✅ Login com JWT
- ✅ Refresh automático de token
- ✅ Logout seguro
- ✅ Verificação de autenticação
- ✅ Perfil do médico logado
- ✅ Alterar senha

### 👨‍⚕️ Médicos
- ✅ Listar todos os médicos
- ✅ Buscar médico por ID
- ✅ Criar novo médico
- ✅ Atualizar médico
- ✅ Deletar médico

### 🤰 Pacientes
- ✅ Listar todas as pacientes
- ✅ Filtrar por médico
- ✅ Buscar paciente por ID
- ✅ Criar nova paciente
- ✅ Atualizar paciente
- ✅ Deletar paciente
- ✅ Busca e filtros avançados

### 🛠️ Utilitários
- ✅ Formatação de datas (dd/MM/yyyy)
- ✅ Cálculo de idade gestacional
- ✅ Cálculo de dias até EDD
- ✅ Verificação de período de assistência
- ✅ Status colorido baseado em EDD
- ✅ Validação de email, senha, telefone
- ✅ Formatação de telefone
- ✅ Validação de cores hexadecimais

---

## 🚀 Como Usar

### 1. Configuração Inicial (Já feita!)

O arquivo `src/app/_layout.tsx` já está configurado com os providers necessários:

```typescript
<QueryClientProvider client={queryClient}>
  <AuthProvider>
    <Stack screenOptions={{ headerShown: false }} />
  </AuthProvider>
</QueryClientProvider>
```

### 2. Exemplo de Uso em Componente

#### Login
```typescript
import { useLogin } from '@/hooks/useAuth';

function MyComponent() {
  const loginMutation = useLogin();

  const handleLogin = async () => {
    const result = await loginMutation.mutateAsync({
      email: 'admin@pregnatrack.com',
      password: 'admin123'
    });
    console.log(result.user);
  };

  return (
    <Button onPress={handleLogin} loading={loginMutation.isPending}>
      Login
    </Button>
  );
}
```

#### Listar Pacientes
```typescript
import { usePatients } from '@/hooks/usePatients';

function PatientsScreen() {
  const { data: patients, isLoading, refetch } = usePatients();

  if (isLoading) return <ActivityIndicator />;

  return (
    <FlatList
      data={patients}
      renderItem={({ item }) => <PatientCard patient={item} />}
      onRefresh={refetch}
      refreshing={isLoading}
    />
  );
}
```

#### Criar Paciente
```typescript
import { useCreatePatient } from '@/hooks/usePatients';

function CreatePatientScreen() {
  const createMutation = useCreatePatient();

  const handleCreate = async (formData) => {
    await createMutation.mutateAsync({
      name: formData.name,
      EDD: formData.edd,
      assistanceDaysBeforeEDD: 30,
      assistanceDaysAfterEDD: 15,
      pregnancyStatus: 'Em acompanhamento',
      doctorId: 1,
    });
  };

  return (
    <Button onPress={handleCreate} loading={createMutation.isPending}>
      Cadastrar
    </Button>
  );
}
```

---

## 🔄 Gerenciamento de Estado

### React Query Cache

O React Query gerencia automaticamente:
- ✅ Cache de requisições
- ✅ Revalidação automática
- ✅ Retry em caso de erro
- ✅ Sincronização entre componentes
- ✅ Invalidação de cache

### Tempos de Cache

```typescript
// Configurado em src/config/queryClient.ts
{
  staleTime: 5 * 60 * 1000,  // 5 minutos
  gcTime: 10 * 60 * 1000,    // 10 minutos
  retry: 2,
}
```

---

## 🔐 Segurança

### Armazenamento de Token

O token JWT é armazenado de forma segura usando `expo-secure-store`:

```typescript
// Salvando
await SecureStore.setItemAsync('authToken', token);

// Lendo
const token = await SecureStore.getItemAsync('authToken');

// Removendo
await SecureStore.deleteItemAsync('authToken');
```

### Interceptors

O Axios está configurado com interceptors que:
1. ✅ Adiciona token automaticamente em todas as requisições
2. ✅ Faz refresh automático do token quando expira
3. ✅ Trata erros 401 (não autorizado)

---

## 📝 Validações

### Formulários com React Hook Form

```typescript
import { formRules } from '@/utils/validationUtils';

const { control } = useForm();

<Controller
  control={control}
  name="email"
  rules={formRules.email}
  render={({ field }) => <TextInput {...field} />}
/>
```

### Validações Disponíveis

- ✅ Email
- ✅ Senha (min 6 caracteres)
- ✅ Nome (apenas letras)
- ✅ Telefone (10-11 dígitos)
- ✅ Cor hexadecimal
- ✅ Paridade (formato G0P0)

---

## 📊 Utilitários de Data

### Funções Disponíveis

```typescript
import {
  formatDate,              // '2025-01-15' -> '15/01/2025'
  formatDateTime,          // Com hora
  formatDateForAPI,        // Date -> '2025-01-15'
  calculateWeeksToEDD,     // Semanas até EDD
  calculateDaysToEDD,      // Dias até EDD
  calculateGestationalAge, // Idade gestacional
  formatGestationalAge,    // '28 semanas'
  calculateAge,            // Idade em anos
  getEDDStatusColor,       // Cor baseada em proximidade
  getEDDStatusMessage,     // '5 dias para EDD'
} from '@/utils/dateUtils';
```

---

## 🎨 Constantes

### Status de Gravidez
```typescript
import { PREGNANCY_STATUS } from '@/constants/api';
// ['Em acompanhamento', 'Pós-parto', 'Pré-natal de risco', 'Alta médica']
```

### Cores Padrão
```typescript
import { PATIENT_COLORS } from '@/constants/api';
// 10 cores pré-definidas
```

### Configurações de Assistência
```typescript
import { DEFAULT_ASSISTANCE } from '@/constants/api';
// { DAYS_BEFORE_EDD: 30, DAYS_AFTER_EDD: 15 }
```

---

## 🐛 Tratamento de Erros

### Padrão de Erro

```typescript
try {
  await mutation.mutateAsync(data);
} catch (error: any) {
  const message = error.response?.data?.message || 'Erro desconhecido';
  const statusCode = error.response?.status;
  
  if (statusCode === 401) {
    // Token inválido - redirecionar para login
  } else if (statusCode === 400) {
    // Dados inválidos
  } else {
    // Outro erro
  }
  
  Alert.alert('Erro', message);
}
```

### Códigos de Status HTTP

- **200** - Sucesso
- **201** - Criado
- **400** - Dados inválidos
- **401** - Não autorizado
- **404** - Não encontrado
- **500** - Erro no servidor

---

## 📱 Tela de Login

Uma tela completa de login já foi criada em `src/app/login.tsx` com:

- ✅ Validação de formulário
- ✅ Loading states
- ✅ Tratamento de erros
- ✅ Design responsivo
- ✅ KeyboardAvoidingView
- ✅ Feedback visual

---

## 🔗 Endpoints da API

Todos os endpoints estão documentados em `FRONTEND_DEVELOPMENT_GUIDE.md`:

### Autenticação (5 endpoints)
- POST `/auth/login`
- POST `/auth/refresh`
- GET `/auth/me`
- GET `/auth/profile`
- PATCH `/auth/change-password`

### Médicos (5 endpoints)
- GET `/doctors`
- GET `/doctors/:id`
- POST `/doctors`
- PATCH `/doctors/:id`
- DELETE `/doctors/:id`

### Pacientes (5 endpoints)
- GET `/patients`
- GET `/patients/:id`
- POST `/patients`
- PATCH `/patients/:id`
- DELETE `/patients/:id`

---

## ⚙️ Configuração da API

### Alterar URL da API

Edite `src/services/api.ts`:

```typescript
const API_URL = __DEV__ 
  ? 'http://localhost:3000'           // Desenvolvimento
  : 'https://your-production-api.com'; // Produção
```

Ou use `src/constants/api.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: __DEV__ ? 'http://localhost:3000' : 'https://api.example.com',
  TIMEOUT: 10000,
};
```

---

## 📖 Exemplos Completos

Consulte **USAGE_GUIDE.md** para:
- ✅ Exemplos de login/logout
- ✅ Listagem de pacientes
- ✅ Criação e edição
- ✅ Busca e filtros
- ✅ Validação de formulários
- ✅ Formatação de dados

---

## 🎯 Próximos Passos Sugeridos

1. **Navegação Condicional**
   - Redirecionar para login se não autenticado
   - Proteger rotas privadas

2. **Telas de CRUD**
   - Lista de pacientes
   - Detalhes de paciente
   - Cadastro/edição de paciente
   - Confirmação de exclusão

3. **Funcionalidades Extras**
   - Pull to refresh
   - Infinite scroll
   - Busca com debounce
   - Notificações push
   - Offline support

4. **UI/UX**
   - Loading skeletons
   - Empty states
   - Error boundaries
   - Toast notifications

---

## 🆘 Suporte

Para dúvidas ou problemas:

1. Consulte `USAGE_GUIDE.md` para exemplos práticos
2. Veja `FRONTEND_DEVELOPMENT_GUIDE.md` para detalhes da API
3. Verifique `REACT_NATIVE_EXAMPLES.md` para código de exemplo

---

## ✨ Resumo

✅ **Serviços criados** - 3 arquivos (auth, doctors, patients)  
✅ **Hooks criados** - 3 arquivos (useAuth, useDoctors, usePatients)  
✅ **Utilitários criados** - 2 arquivos (dateUtils, validationUtils)  
✅ **Configuração** - QueryClient + AuthContext  
✅ **Exemplo** - Tela de login funcional  
✅ **Documentação** - 4 arquivos MD completos  

**🚀 Tudo pronto para começar a desenvolver o frontend do PregnaTrack!**
