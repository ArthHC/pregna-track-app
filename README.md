# 🤰 PregnaTrack - Aplicativo de Controle de Acompanhamento Pré-Natal

Sistema de gerenciamento de pacientes gestantes desenvolvido com React Native + Expo, integrado com API NestJS.

## � Sobre o Projeto

PregnaTrack é um aplicativo mobile para médicos obstetras gerenciarem suas pacientes gestantes, acompanhando:
- Data Provável do Parto (EDD)
- Status da gravidez
- Períodos de assistência
- Dados completos das pacientes
- Observações e anotações

---

## ✨ Funcionalidades

### 🔐 Autenticação
- [x] Login com JWT
- [x] Refresh automático de token
- [x] Armazenamento seguro com `expo-secure-store`
- [x] Logout

### 👨‍⚕️ Gestão de Médicos
- [x] Perfil do médico logado
- [x] Listar médicos
- [x] Criar, editar e deletar médicos

### 🤰 Gestão de Pacientes
- [x] Listar pacientes
- [x] Filtrar por médico
- [x] Busca por nome
- [x] Criar, editar e deletar pacientes
- [x] Visualizar detalhes completos
- [x] Cálculo automático de idade gestacional
- [x] Status visual por proximidade do EDD

---

## 🚀 Quick Start

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar API

Edite `src/services/api.ts` com a URL da sua API:

```typescript
const API_URL = __DEV__ 
  ? 'http://localhost:3000'  // URL da API local
  : 'https://your-production-api.com';
```

**⚠️ Para Android Emulator, use:** `http://10.0.2.2:3000`  
**⚠️ Para dispositivo físico, use seu IP local:** `http://192.168.1.XXX:3000`

### 3. Rodar o App

```bash
npm start
```

Escolha uma opção:
- Pressione `a` para Android
- Pressione `i` para iOS
- Pressione `w` para Web
- Escaneie o QR Code com Expo Go

---

## 📚 Documentação

### Guias Principais
- **[FRONTEND_DEVELOPMENT_GUIDE.md](FRONTEND_DEVELOPMENT_GUIDE.md)** - Manual completo da API (15 endpoints)
- **[USAGE_GUIDE.md](USAGE_GUIDE.md)** - ⭐ Como usar os hooks e serviços (exemplos práticos)
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Guia de testes e troubleshooting
- **[API_INTEGRATION_README.md](API_INTEGRATION_README.md)** - Visão geral da integração
- **[API_INTEGRATION_SUMMARY.md](API_INTEGRATION_SUMMARY.md)** - Resumo completo

### Exemplos de Código
- **[REACT_NATIVE_EXAMPLES.md](REACT_NATIVE_EXAMPLES.md)** - Exemplos prontos para copiar

---

## 🏗️ Estrutura do Projeto

```
src/
├── services/          # Serviços de API
│   ├── api.ts         # Configuração Axios + interceptors
│   ├── authService.ts # Autenticação
│   ├── doctorsService.ts
│   └── patientsService.ts
│
├── hooks/             # React Query hooks
│   ├── useAuth.ts
│   ├── useDoctors.ts
│   └── usePatients.ts
│
├── utils/             # Utilitários
│   ├── dateUtils.ts   # 15 funções de data/tempo
│   └── validationUtils.ts
│
├── config/            # Configurações
│   └── queryClient.ts
│
├── contexts/          # React Context
│   └── AuthContext.tsx
│
├── constants/         # Constantes
│   └── api.ts
│
└── app/               # Telas (Expo Router)
    ├── _layout.tsx    # Layout principal com providers
    ├── login.tsx      # Tela de login
    └── (tabs)/        # Navegação em tabs
        └── list.tsx   # Lista de pacientes
```

---

## 🔧 Tecnologias

### Core
- **React Native** - Framework mobile
- **Expo** - Plataforma de desenvolvimento
- **TypeScript** - Tipagem estática

### Estado e Dados
- **@tanstack/react-query** - Cache e sincronização
- **Axios** - Cliente HTTP
- **expo-secure-store** - Armazenamento seguro

### Formulários e Validação
- **react-hook-form** - Gerenciamento de formulários
- **date-fns** - Manipulação de datas

### Navegação
- **expo-router** - Roteamento file-based

---

## 📦 Dependências Principais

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

## 🎯 Como Usar

### Login
```typescript
import { useLogin } from '@/hooks/useAuth';

const loginMutation = useLogin();

await loginMutation.mutateAsync({
  email: 'admin@pregnatrack.com',
  password: 'admin123'
});
```

### Listar Pacientes
```typescript
import { usePatients } from '@/hooks/usePatients';

const { data: patients, isLoading, refetch } = usePatients();
```

### Criar Paciente
```typescript
import { useCreatePatient } from '@/hooks/usePatients';

const createMutation = useCreatePatient();

await createMutation.mutateAsync({
  name: 'Maria Silva',
  EDD: '2025-12-01',
  assistanceDaysBeforeEDD: 30,
  assistanceDaysAfterEDD: 15,
  pregnancyStatus: 'Em acompanhamento',
  doctorId: 1,
});
```

**📖 Mais exemplos em [USAGE_GUIDE.md](USAGE_GUIDE.md)**

---

## 🔐 Credenciais de Teste

```
Email: admin@pregnatrack.com
Senha: admin123
```

---

## 🧪 Testes

### Verificar API
```bash
curl http://localhost:3000
```

### Testar Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@pregnatrack.com","password":"admin123"}'
```

**📖 Guia completo em [TESTING_GUIDE.md](TESTING_GUIDE.md)**

---

## 🐛 Troubleshooting

### Network Error
- Verifique se a API está rodando
- Para Android: use `http://10.0.2.2:3000`
- Para dispositivo físico: use IP local

### 401 Unauthorized
- Faça login novamente
- Verifique se o token está sendo salvo

### Cannot find module
- Use alias `@/` nos imports
- Exemplo: `import { usePatients } from '@/hooks/usePatients'`

**📖 Mais soluções em [TESTING_GUIDE.md](TESTING_GUIDE.md)**

---

## 📊 Status do Projeto

- ✅ Integração com API (15/15 endpoints)
- ✅ Autenticação completa
- ✅ CRUD de pacientes
- ✅ CRUD de médicos
- ✅ Hooks React Query
- ✅ Utilitários de data e validação
- ✅ Tela de login
- ✅ Exemplo de lista de pacientes
- 🚧 Telas de cadastro/edição
- 🚧 Dashboard
- 🚧 Notificações push

---

## 🎯 Próximos Passos

1. Implementar telas de CRUD completas
2. Adicionar dashboard com estatísticas
3. Implementar notificações para EDDs próximos
4. Adicionar modo offline
5. Gráficos e relatórios
6. Exportação de dados

---

## 📖 Recursos

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)

---

## 👨‍💻 Desenvolvimento

### Comandos Úteis

```bash
# Iniciar desenvolvimento
npm start

# Android
npm run android

# iOS
npm run ios

# Web
npm run web

# Lint
npm run lint

# Reset projeto
npm run reset-project
```

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/amazing-feature`)
3. Commit suas mudanças (`git commit -m 'Add amazing feature'`)
4. Push para a branch (`git push origin feature/amazing-feature`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto é um TCC (Trabalho de Conclusão de Curso).

---

## 👥 Autores

Desenvolvido como parte do TCC.

---

## 🙏 Agradecimentos

- Expo Team
- React Native Community
- TanStack Query Team

---

**🚀 Pronto para desenvolver! Consulte os guias de documentação para mais detalhes.**
