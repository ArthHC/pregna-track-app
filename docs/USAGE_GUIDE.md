# 🚀 Como Usar os Serviços e Hooks - PregnaTrack

## 📦 Estrutura Criada

```
src/
├── services/
│   ├── api.ts                 # Configuração Axios + Interceptors
│   ├── authService.ts         # Serviços de autenticação
│   ├── doctorsService.ts      # Serviços de médicos
│   └── patientsService.ts     # Serviços de pacientes
├── hooks/
│   ├── useAuth.ts            # Hooks de autenticação
│   ├── useDoctors.ts         # Hooks de médicos
│   └── usePatients.ts        # Hooks de pacientes
├── utils/
│   ├── dateUtils.ts          # Utilitários de data
│   └── validationUtils.ts    # Utilitários de validação
├── config/
│   └── queryClient.ts        # Configuração React Query
└── contexts/
    └── AuthContext.tsx       # Context de autenticação
```

---

## 🔧 Setup Inicial

### 1. Configurar Providers no App

Edite seu arquivo principal (App.tsx ou _layout.tsx):

```typescript
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './src/config/queryClient';
import { AuthProvider } from './src/contexts/AuthContext';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {/* Seu app aqui */}
      </AuthProvider>
    </QueryClientProvider>
  );
}
```

---

## 🔐 Exemplos de Uso - Autenticação

### Login

```typescript
import { useLogin } from '@/hooks/useAuth';
import { Alert } from 'react-native';

function LoginScreen() {
  const loginMutation = useLogin();

  const handleLogin = async () => {
    try {
      const result = await loginMutation.mutateAsync({
        email: 'admin@pregnatrack.com',
        password: 'admin123'
      });
      
      console.log('Login sucesso:', result.user);
      // Navegar para tela principal
      
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Erro ao fazer login');
    }
  };

  return (
    <Button 
      onPress={handleLogin} 
      loading={loginMutation.isPending}
    >
      Entrar
    </Button>
  );
}
```

### Obter Perfil do Médico

```typescript
import { useProfile } from '@/hooks/useAuth';

function ProfileScreen() {
  const { data: profile, isLoading, error } = useProfile();

  if (isLoading) return <ActivityIndicator />;
  if (error) return <Text>Erro ao carregar perfil</Text>;

  return (
    <View>
      <Text>Nome: {profile?.name}</Text>
      <Text>Email: {profile?.email}</Text>
      <Text>Data Nascimento: {formatDate(profile?.dateOfBirth)}</Text>
    </View>
  );
}
```

### Logout

```typescript
import { useLogout } from '@/hooks/useAuth';
import { useRouter } from 'expo-router';

function SettingsScreen() {
  const logoutMutation = useLogout();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      router.replace('/login');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao fazer logout');
    }
  };

  return (
    <Button onPress={handleLogout} loading={logoutMutation.isPending}>
      Sair
    </Button>
  );
}
```

### Alterar Senha

```typescript
import { useChangePassword } from '@/hooks/useAuth';

function ChangePasswordScreen() {
  const changePasswordMutation = useChangePassword();

  const handleChangePassword = async () => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: 'admin123',
        newPassword: 'novasenha123'
      });
      
      Alert.alert('Sucesso', 'Senha alterada com sucesso!');
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Erro ao alterar senha');
    }
  };

  return (
    <Button 
      onPress={handleChangePassword} 
      loading={changePasswordMutation.isPending}
    >
      Alterar Senha
    </Button>
  );
}
```

---

## 🤰 Exemplos de Uso - Pacientes

### Listar Pacientes

```typescript
import { usePatients } from '@/hooks/usePatients';
import { FlatList } from 'react-native';

function PatientsListScreen() {
  const { data: patients, isLoading, refetch } = usePatients();

  if (isLoading) return <ActivityIndicator />;

  return (
    <FlatList
      data={patients}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <View>
          <Text>{item.name} {item.surname}</Text>
          <Text>EDD: {formatDate(item.EDD)}</Text>
          <Text>Status: {item.pregnancyStatus}</Text>
        </View>
      )}
      refreshing={isLoading}
      onRefresh={refetch}
    />
  );
}
```

### Listar Pacientes de um Médico Específico

```typescript
import { usePatients } from '@/hooks/usePatients';

function MyPatientsScreen() {
  const doctorId = 1; // ID do médico logado
  const { data: patients, isLoading } = usePatients(doctorId);

  return (
    // Renderizar lista
  );
}
```

### Buscar Paciente por ID

```typescript
import { usePatient } from '@/hooks/usePatients';
import { useLocalSearchParams } from 'expo-router';

function PatientDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { data: patient, isLoading } = usePatient(Number(id));

  if (isLoading) return <ActivityIndicator />;
  if (!patient) return <Text>Paciente não encontrada</Text>;

  return (
    <View>
      <Text>Nome: {patient.name} {patient.surname}</Text>
      <Text>Telefone: {formatPhoneNumber(patient.phoneNumber)}</Text>
      <Text>EDD: {formatDate(patient.EDD)}</Text>
      <Text>Idade Gestacional: {formatGestationalAge(patient.EDD)}</Text>
      <Text>Status: {patient.pregnancyStatus}</Text>
      <Text>Médico: {patient.doctor.name}</Text>
      {patient.observation && <Text>Obs: {patient.observation}</Text>}
    </View>
  );
}
```

### Criar Paciente

```typescript
import { useCreatePatient } from '@/hooks/usePatients';
import { useForm, Controller } from 'react-hook-form';

function CreatePatientScreen() {
  const createMutation = useCreatePatient();
  const { control, handleSubmit } = useForm();

  const onSubmit = async (data: any) => {
    try {
      await createMutation.mutateAsync({
        name: data.name,
        surname: data.surname,
        phoneNumber: data.phoneNumber,
        EDD: formatDateForAPI(data.edd),
        assistanceDaysBeforeEDD: 30,
        assistanceDaysAfterEDD: 15,
        pregnancyStatus: 'Em acompanhamento',
        doctorId: 1, // ID do médico logado
      });
      
      Alert.alert('Sucesso', 'Paciente cadastrada com sucesso!');
      // Navegar de volta
      
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Erro ao cadastrar');
    }
  };

  return (
    <View>
      <Controller
        control={control}
        name="name"
        rules={{ required: 'Nome é obrigatório' }}
        render={({ field }) => (
          <TextInput
            placeholder="Nome"
            value={field.value}
            onChangeText={field.onChange}
          />
        )}
      />
      
      <Button 
        onPress={handleSubmit(onSubmit)} 
        loading={createMutation.isPending}
      >
        Cadastrar
      </Button>
    </View>
  );
}
```

### Atualizar Paciente

```typescript
import { useUpdatePatient } from '@/hooks/usePatients';

function EditPatientScreen() {
  const updateMutation = useUpdatePatient();
  const patientId = 1;

  const handleUpdate = async () => {
    try {
      await updateMutation.mutateAsync({
        id: patientId,
        data: {
          pregnancyStatus: 'Pós-parto',
          babyBirthDate: formatDateForAPI(new Date()),
        }
      });
      
      Alert.alert('Sucesso', 'Paciente atualizada!');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao atualizar paciente');
    }
  };

  return (
    <Button onPress={handleUpdate} loading={updateMutation.isPending}>
      Atualizar
    </Button>
  );
}
```

### Deletar Paciente

```typescript
import { useDeletePatient } from '@/hooks/usePatients';
import { Alert } from 'react-native';

function PatientDetailsScreen() {
  const deleteMutation = useDeletePatient();
  const patientId = 1;

  const handleDelete = () => {
    Alert.alert(
      'Confirmar',
      'Deseja realmente deletar esta paciente?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Deletar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(patientId);
              Alert.alert('Sucesso', 'Paciente removida!');
              // Navegar de volta
            } catch (error) {
              Alert.alert('Erro', 'Erro ao deletar paciente');
            }
          }
        }
      ]
    );
  };

  return (
    <Button 
      onPress={handleDelete} 
      loading={deleteMutation.isPending}
      color="red"
    >
      Deletar Paciente
    </Button>
  );
}
```

### Busca e Filtros

```typescript
import { usePatientsFiltered } from '@/hooks/usePatients';
import { useState } from 'react';

function PatientsSearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>();
  
  const { data: patients, isLoading } = usePatientsFiltered(undefined, {
    searchQuery,
    pregnancyStatus: statusFilter,
    sortBy: 'EDD'
  });

  return (
    <View>
      <TextInput
        placeholder="Buscar paciente..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      
      <Picker
        selectedValue={statusFilter}
        onValueChange={setStatusFilter}
      >
        <Picker.Item label="Todos" value={undefined} />
        <Picker.Item label="Em acompanhamento" value="Em acompanhamento" />
        <Picker.Item label="Pós-parto" value="Pós-parto" />
      </Picker>

      <FlatList
        data={patients}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Text>{item.name} - {formatDate(item.EDD)}</Text>
        )}
      />
    </View>
  );
}
```

---

## 👨‍⚕️ Exemplos de Uso - Médicos

### Listar Médicos

```typescript
import { useDoctors } from '@/hooks/useDoctors';

function DoctorsListScreen() {
  const { data: doctors, isLoading } = useDoctors();

  if (isLoading) return <ActivityIndicator />;

  return (
    <FlatList
      data={doctors}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <View>
          <Text>{item.name} {item.surname}</Text>
          <Text>{item.email}</Text>
        </View>
      )}
    />
  );
}
```

### Criar Médico

```typescript
import { useCreateDoctor } from '@/hooks/useDoctors';

function CreateDoctorScreen() {
  const createMutation = useCreateDoctor();

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync({
        name: 'Dr. João',
        surname: 'Silva',
        email: 'joao.silva@email.com',
        password: '123456',
        dateOfBirth: '1980-05-15',
      });
      
      Alert.alert('Sucesso', 'Médico cadastrado!');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao cadastrar médico');
    }
  };

  return (
    <Button onPress={handleCreate} loading={createMutation.isPending}>
      Cadastrar Médico
    </Button>
  );
}
```

---

## 🛠️ Exemplos de Uso - Utilitários

### Formatação de Datas

```typescript
import { 
  formatDate, 
  formatDateTime,
  formatGestationalAge,
  calculateAge,
  getEDDStatusMessage,
  getEDDStatusColor 
} from '@/utils/dateUtils';

function PatientCard({ patient }) {
  const age = calculateAge(patient.dateOfBirth);
  const statusColor = getEDDStatusColor(
    patient.EDD, 
    patient.assistanceDaysBeforeEDD,
    patient.assistanceDaysAfterEDD
  );

  return (
    <View>
      <Text>{patient.name}, {age} anos</Text>
      <Text>EDD: {formatDate(patient.EDD)}</Text>
      <Text>{formatGestationalAge(patient.EDD)}</Text>
      <View style={{ backgroundColor: statusColor }}>
        <Text>{getEDDStatusMessage(patient.EDD)}</Text>
      </View>
    </View>
  );
}
```

### Validação de Formulários

```typescript
import { formRules, isValidEmail } from '@/utils/validationUtils';
import { useForm, Controller } from 'react-hook-form';

function LoginForm() {
  const { control, handleSubmit, formState: { errors } } = useForm();

  return (
    <View>
      <Controller
        control={control}
        name="email"
        rules={formRules.email}
        render={({ field }) => (
          <TextInput
            placeholder="Email"
            value={field.value}
            onChangeText={field.onChange}
          />
        )}
      />
      {errors.email && <Text>{errors.email.message}</Text>}

      <Controller
        control={control}
        name="password"
        rules={formRules.password}
        render={({ field }) => (
          <TextInput
            placeholder="Senha"
            secureTextEntry
            value={field.value}
            onChangeText={field.onChange}
          />
        )}
      />
      {errors.password && <Text>{errors.password.message}</Text>}
    </View>
  );
}
```

---

## 🔄 Refresh e Invalidação de Cache

```typescript
import { queryClient } from '@/config/queryClient';

// Forçar atualização de todas as pacientes
queryClient.invalidateQueries({ queryKey: ['patients'] });

// Forçar atualização de uma paciente específica
queryClient.invalidateQueries({ queryKey: ['patient', patientId] });

// Limpar todo o cache (logout)
queryClient.clear();
```

---

## ⚠️ Tratamento de Erros

```typescript
import axios from 'axios';

try {
  await createMutation.mutateAsync(data);
} catch (error) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message || 'Erro desconhecido';
    const statusCode = error.response?.status;
    
    if (statusCode === 401) {
      Alert.alert('Não autorizado', 'Faça login novamente');
    } else if (statusCode === 400) {
      Alert.alert('Dados inválidos', message);
    } else {
      Alert.alert('Erro', message);
    }
  }
}
```

---

## 📱 Dicas de Uso

1. **Sempre use os hooks**, não chame os services diretamente nos componentes
2. **Loading states** são gerenciados automaticamente pelo React Query
3. **Erros** podem ser capturados com try/catch ou usando `error` do hook
4. **Cache** é gerenciado automaticamente, mas você pode invalidar manualmente
5. **Refetch** automático ao focar na tela ou reconectar à internet
6. Use `isPending` para mostrar loading states
7. Use `isError` e `error` para mostrar mensagens de erro
8. Use `refetch()` para atualizar dados manualmente (pull-to-refresh)

---

## 🎯 Próximos Passos

1. ✅ Integrar providers no app principal
2. ✅ Criar telas de login e cadastro
3. ✅ Implementar navegação baseada em autenticação
4. ✅ Criar telas de listagem de pacientes
5. ✅ Implementar formulários de cadastro/edição
6. ✅ Adicionar notificações/alertas
7. ✅ Implementar busca e filtros avançados

---

**🚀 Tudo pronto para começar a desenvolver! Todos os serviços estão configurados e prontos para uso.**
