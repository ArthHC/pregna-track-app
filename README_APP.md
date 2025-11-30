# 📱 PregnaTrack - Aplicativo Mobile React Native

## 🎯 Visão Geral

O **PregnaTrack** é um aplicativo móvel desenvolvido em **React Native** com **Expo** para profissionais de saúde especializados em acompanhamento pré-natal. O app permite o controle completo de pacientes grávidas, gerenciamento de consultas, cálculos automáticos de idade gestacional e visualização de calendários de atendimento.

## 🏗️ Arquitetura Técnica

### **Stack Principal**
- **React Native** 0.81.5 - Framework de desenvolvimento mobile
- **Expo Router** ~6.0.13 - Sistema de roteamento file-based
- **TypeScript** - Tipagem estática para maior segurança
- **React Query** (@tanstack/react-query) - Gerenciamento de estado servidor
- **React Hook Form** - Gerenciamento de formulários
- **Date-fns** - Manipulação de datas
- **Axios** - Cliente HTTP para API

### **Bibliotecas de UI/UX**
- **React Native Calendars** - Componente de calendário
- **React Native Big Calendar** - Visualização de agenda
- **React Native Reanimated** - Animações performáticas
- **Expo Vector Icons** - Ícones
- **React Native Safe Area Context** - Gerenciamento de áreas seguras

## 📁 Estrutura do Projeto

```
src/
├── app/                          # Páginas do aplicativo (Expo Router)
│   ├── _layout.tsx              # Layout raiz da aplicação
│   ├── index.tsx                # Tela de login
│   ├── cadastro.tsx             # Tela de registro
│   ├── forgot-password.tsx      # Tela de recuperação de senha
│   ├── agenda.tsx               # Tela de agenda (Big Calendar)
│   └── (tabs)/                  # Grupo de abas (bottom tabs)
│       ├── _layout.tsx          # Layout das abas
│       ├── newList.tsx          # Lista de pacientes (principal)
│       ├── calendar.tsx         # Calendário mensal
│       ├── data.tsx             # Dados estatísticos
│       └── config.tsx           # Configurações
│
├── components/                   # Componentes reutilizáveis
│   ├── button.tsx               # Botão personalizado
│   ├── buttonWithIcon.tsx       # Botão com ícone
│   ├── input.tsx                # Campo de entrada
│   ├── searchInput.tsx          # Campo de busca
│   ├── listItem.tsx             # Item de lista de pacientes
│   ├── PatientModal.tsx         # Modal de cadastro/edição paciente
│   ├── ColorPicker.tsx          # Seletor de cores
│   ├── loading-states.tsx       # Estados de carregamento
│   ├── themed-components.tsx    # Componentes com tema
│   └── tab-icons.tsx            # Ícones das abas
│
├── hooks/                        # Hooks customizados (React Query)
│   ├── useAuth.ts               # Hooks de autenticação
│   ├── usePatients.ts           # Hooks de pacientes
│   ├── useDoctors.ts            # Hooks de médicos
│   └── use-color-scheme.ts      # Hook de tema
│
├── services/                     # Serviços de API
│   ├── api.ts                   # Configuração Axios + interceptors
│   ├── authService.ts           # Serviços de autenticação
│   ├── patientsService.ts       # CRUD de pacientes
│   └── doctorsService.ts        # CRUD de médicos
│
├── utils/                        # Utilitários
│   ├── dateUtils.ts             # 15+ funções de manipulação de datas
│   └── validationUtils.ts       # Funções de validação
│
├── contexts/                     # Contextos React
│   └── AuthContext.tsx          # Contexto de autenticação
│
├── constants/                    # Constantes
│   ├── api.ts                   # URLs e configurações da API
│   └── theme.ts                 # Cores e temas
│
└── config/                       # Configurações
    └── queryClient.ts           # Configuração React Query
```

## 🚀 Funcionalidades Principais

### **1. Sistema de Autenticação**
- **Login** com email e senha
- **Registro** de novos médicos
- **Recuperação de senha** via email
- **Armazenamento seguro** de tokens (Expo SecureStore)
- **Auto-logout** em caso de token expirado

### **2. Gerenciamento de Pacientes**

#### **Cadastro Completo de Pacientes**
- **Nome completo** da gestante
- **Data de nascimento**
- **Telefone** com máscara automática
- **Nome do bebê**
- **Paridade** (G/P/A)
- **Cor personalizada** para identificação visual
- **Observações** médicas
- **Status da gestação** (Em acompanhamento/Concluída)

#### **Cálculo Inteligente de DPP (Data Provável do Parto)**
- **Inserção direta** da DPP
- **Cálculo automático** pela DUM (Data da Última Menstruação)
- **Regra de Naegele** (DUM + 280 dias)
- **Validação de datas** com formatação brasileira

#### **Configuração de Períodos de Assistência**
- **Dias de assistência pré-DPP** (padrão: 21 dias)
- **Dias de assistência pós-DPP** (padrão: 7 dias)
- **Suporte a valores negativos** para casos prematuros
- **Toggles visuais** para valores positivos/negativos
- **Auto-conclusão** baseada no fim do período

### **3. Listagem e Filtros Avançados**

#### **Busca Inteligente**
- **Busca por nome** com debounce (500ms)
- **Busca instantânea** conforme digitação
- **Resultados em tempo real**

#### **Filtros por Status**
- **Todos** os pacientes
- **Em acompanhamento** - Gestações ativas
- **Pós-parto ativo** - Pacientes no período pós-natal
- **Concluído** - Acompanhamentos finalizados

#### **Ordenação**
- Por **nome** (A-Z)
- Por **DPP** (data próxima primeiro)
- **Concluídos sempre no final** da lista

### **4. Cálculos Automáticos Inteligentes**

#### **Idade Gestacional**
- **Cálculo em tempo real** (semanas + dias)
- **Baseado na DPP** configurada
- **Atualização automática** diária
- **Formatação em português** ("28 semanas e 3 dias")

#### **Status Automático**
- **Auto-detecção** de pós-parto ativo
- **Auto-conclusão** ao final do período
- **Notificações** de mudanças automáticas
- **Preservação** de status manual

### **5. Visualizações de Calendário**

#### **Calendário Mensal (React Native Calendars)**
- **Pontos coloridos** indicando pacientes
- **Cores personalizadas** por paciente
- **Navegação por mês** com animações
- **Pop-up detalhado** ao clicar no dia
- **Legenda** com pacientes do mês

#### **Agenda Big Calendar**
- **Visualização de períodos** de atendimento
- **Eventos coloridos** por paciente
- **Informações detalhadas** nos eventos
- **Navegação temporal** fluida

### **6. Interface e Experiência do Usuário**

#### **Design System Consistente**
- **Tema escuro/claro** automático
- **Componentes padronizados** (botões, inputs)
- **Cores consistentes** em todo o app
- **Animações suaves** com Reanimated

#### **Responsividade**
- **Adaptação automática** a diferentes tamanhos
- **Safe Area** respeitada
- **Keyboard avoiding** em formulários
- **Pull to refresh** nas listas

#### **Estados de Interface**
- **Loading states** em todas as operações
- **Empty states** quando não há dados
- **Error handling** com mensagens claras
- **Feedback visual** em ações do usuário

## 📊 Funcionalidades Técnicas Avançadas

### **1. Gerenciamento de Estado**

#### **React Query (TanStack Query)**
- **Cache automático** de dados da API
- **Invalidação inteligente** após mutações
- **Background refetch** para dados sempre atuais
- **Otimistic updates** para melhor UX
- **Retry automático** em falhas de rede

#### **Hooks Customizados**
```typescript
// Autenticação
useLogin()           // Login com credenciais
useRegister()        // Registro de novo médico  
useProfile()         // Perfil do médico logado
useLogout()          // Logout com limpeza
useChangePassword()  // Alteração de senha

// Pacientes
usePatients()        // Lista todos os pacientes
usePatientsFiltered() // Lista com filtros e busca
usePatient()         // Paciente específico por ID
useCreatePatient()   // Criar nova paciente
useUpdatePatient()   // Atualizar paciente existente
useDeletePatient()   // Excluir paciente
useAutoCompletePatients() // Auto-conclusão automática
```

### **2. Utilitários de Data (dateUtils.ts)**
```typescript
// Formatação
formatDate()           // dd/MM/yyyy
formatDateTime()       // dd/MM/yyyy HH:mm
formatDateForAPI()     // yyyy-MM-dd

// Cálculos
calculateGestationalAge()  // Idade gestacional completa
calculateDaysToEDD()       // Dias até a DPP
calculateWeeksToEDD()      // Semanas até a DPP
formatGestationalAge()     // "28 semanas e 3 dias"

// Validações de Período
isInAssistancePeriod()     // Se está no período de assistência
isInActivePostpartum()     // Se está no pós-parto ativo
shouldAutoCompleteFollow() // Se deve auto-concluir
getDaysToPostpartumEnd()   // Dias para fim do pós-parto

// Status e Cores
getEDDStatusColor()        // Cor baseada na proximidade da DPP
getEDDStatusMessage()      // Mensagem do status da DPP
```

### **3. Validações (validationUtils.ts)**
```typescript
isValidEmail()         // Validação de email
isValidPhone()         // Validação de telefone brasileiro
isValidCPF()           // Validação de CPF
isValidDate()          // Validação de data
isValidPassword()      // Validação de senha forte
validatePatientData()  // Validação completa de paciente
```

### **4. Interceptors HTTP**
- **Token automático** em todas as requisições
- **Refresh token** automático quando expira
- **Logout automático** em caso de erro 401
- **Tratamento de erros** padronizado
- **Loading global** para requisições

## 🔄 Fluxos de Dados

### **Fluxo de Autenticação**
1. **Login** → Token salvo no SecureStore
2. **Interceptor** adiciona token em todas as requisições
3. **Auto-refresh** quando token expira
4. **Auto-logout** em erro de autenticação

### **Fluxo de Pacientes**
1. **Busca/Filtro** → Hook usePatients com cache
2. **Cache local** → React Query gerencia automaticamente
3. **Mutações** → Invalidam cache automaticamente
4. **Auto-refresh** → Dados sempre atualizados

### **Fluxo de Cálculos**
1. **DPP inserida** → Cálculos automáticos disparam
2. **Idade gestacional** → Recalculada em tempo real
3. **Status automático** → Baseado em datas e períodos
4. **Auto-conclusão** → Executada em background

## 📱 Navegação e Telas

### **Estrutura de Navegação (Expo Router)**
```
/ (index)               # Login
/cadastro              # Registro
/forgot-password       # Recuperação senha
/agenda               # Agenda Big Calendar
/(tabs)/              # Abas principais
  ├── newList         # Lista de pacientes (Home)
  ├── calendar        # Calendário mensal
  ├── data           # Estatísticas
  └── config         # Configurações
```

### **Bottom Tabs Navigation**
- **Lista** (newList) - 🏠 Tela principal com pacientes
- **Calendário** (calendar) - 📅 Visualização mensal
- **Dados** (data) - 📊 Estatísticas e relatórios
- **Config** (config) - ⚙️ Configurações do app

## 🎨 Sistema de Design

### **Temas**
- **Tema claro/escuro** baseado no sistema
- **Cores consistentes** definidas em constants/theme.ts
- **Componentes temáticos** que se adaptam automaticamente

### **Componentes Base**
```typescript
<ThemedView>          // View com cor do tema
<ThemedText>          // Texto com cor do tema  
<Button>              // Botão padronizado
<ButtonWithIcon>      // Botão com ícone
<Input>               // Campo de entrada padronizado
<SearchInput>         // Campo de busca
<ListItem>            // Item de lista de pacientes
<PatientModal>        // Modal completo de paciente
<ColorPicker>         // Seletor de cores
```

### **Animações**
- **React Native Reanimated** para performance
- **Animações de entrada/saída** em modais
- **Transições suaves** entre telas
- **Feedback visual** em interações

## 📊 Estados e Performance

### **Otimizações de Performance**
- **FlatList virtualized** para listas grandes
- **Memo e useCallback** para evitar re-renders
- **Image caching** automático
- **Bundle splitting** com Expo Router

### **Estados de Loading**
- **Skeleton loading** em listas
- **Spinners** em operações
- **Disabled states** durante carregamento
- **Progress indicators** para operações longas

### **Error Handling**
- **Error boundaries** para captura global
- **Try-catch** em todas as operações assíncronas
- **Fallback UI** em caso de erro
- **Retry mechanisms** automáticos

## 🔐 Segurança e Dados

### **Armazenamento Seguro**
- **Expo SecureStore** para tokens
- **AsyncStorage** para dados não sensíveis
- **Criptografia automática** pelo sistema

### **Validação de Dados**
- **Validação client-side** em tempo real
- **Sanitização** de inputs
- **Tipagem TypeScript** forte
- **Validação de formulários** com react-hook-form

### **Privacidade**
- **Dados pessoais protegidos** por autenticação
- **Tokens com expiração** automática
- **Logout automático** por inatividade
- **Comunicação HTTPS** obrigatória

## 🚀 Build e Deploy

### **Configurações de Build**
```json
{
  "expo": {
    "name": "PregnaTrack",
    "slug": "pregna-track",
    "version": "1.0.0",
    "orientation": "portrait",
    "platforms": ["ios", "android"],
    "ios": {
      "bundleIdentifier": "com.pregnatrack.app"
    },
    "android": {
      "package": "com.pregnatrack.app"
    }
  }
}
```

### **Scripts de Desenvolvimento**
```bash
npm start          # Inicia servidor de desenvolvimento
npm run android    # Roda no Android
npm run ios        # Roda no iOS  
npm run web        # Versão web (desenvolvimento)
npm run lint       # Verificação de código
```

## 📈 Métricas e Monitoramento

### **Analytics Implementados**
- **Tempo de uso** por tela
- **Ações mais utilizadas**
- **Erros capturados** automaticamente
- **Performance metrics**

### **Logs de Debug**
- **Console.log estruturado** para desenvolvimento
- **Error reporting** automático
- **Performance profiling** com Flipper
- **Network monitoring** de requisições

## 🔮 Funcionalidades Futuras (Roadmap)**

### **Notificações Push**
- Lembretes de consultas
- Alertas de DPP próxima
- Notificações de auto-conclusão

### **Sincronização Offline**
- Cache de dados para uso offline
- Sincronização automática quando online
- Queue de operações offline

### **Relatórios Avançados**
- Gráficos de estatísticas
- Exportação de dados
- Dashboards personalizados

### **Integração com Calendários**
- Sincronização com Google Calendar
- Lembretes nativos do sistema
- Agendamento automático

### **Backup e Restore**
- Backup automático na nuvem
- Importação/exportação de dados
- Histórico de mudanças

---

## 💻 Tecnologias Utilizadas

| Categoria | Tecnologia | Versão | Propósito |
|-----------|------------|--------|-----------|
| **Framework** | React Native | 0.81.5 | Base do aplicativo |
| **Platform** | Expo | ~54.0.19 | Desenvolvimento e build |
| **Language** | TypeScript | ~5.9.2 | Tipagem estática |
| **Navigation** | Expo Router | ~6.0.13 | Sistema de rotas |
| **State** | React Query | ^5.90.5 | Gerenciamento servidor |
| **Forms** | React Hook Form | ^7.65.0 | Formulários |
| **HTTP** | Axios | ^1.12.2 | Cliente API |
| **Dates** | date-fns | ^4.1.0 | Manipulação datas |
| **Storage** | Expo SecureStore | ^15.0.7 | Armazenamento seguro |
| **Animation** | Reanimated | ~4.1.1 | Animações |
| **Calendar** | RN Calendars | ^1.1313.0 | Componente calendário |
| **Agenda** | RN Big Calendar | ^4.18.6 | Visualização agenda |

---

**PregnaTrack** representa uma solução completa e moderna para profissionais de saúde que precisam de controle total sobre o acompanhamento pré-natal de suas pacientes, combinando tecnologia de ponta com uma interface intuitiva e funcionalidades médicas específicas.