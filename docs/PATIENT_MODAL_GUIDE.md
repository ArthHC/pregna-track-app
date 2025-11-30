# PatientModal - Modal de Criação/Edição de Pacientes

## 📋 Visão Geral

O `PatientModal` é um componente modal animado que permite criar e editar informações de pacientes. Ele sobe de baixo da tela com animação suave e ocupa 80% da altura da tela, exatamente como mostrado na imagem de referência.

## ✨ Características

- **Animação suave** - Sobe de baixo com spring animation
- **Responsivo** - Ocupa 80% da altura da tela
- **Validação de formulário** - Campos obrigatórios e formatação automática
- **Teclado otimizado** - KeyboardAvoidingView para melhor UX
- **Cores customizáveis** - Seletor de cores para cada paciente
- **Formatação automática** - Telefone e datas formatados automaticamente

## 🎯 Como Usar

### 1. Importar o componente

```tsx
import { PatientModal } from '../components/PatientModal';
```

### 2. Estado no componente pai

```tsx
const [modalVisible, setModalVisible] = useState(false);
const [selectedPatient, setSelectedPatient] = useState(null);
const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
```

### 3. Funções de controle

```tsx
const handleCreatePatient = () => {
  setSelectedPatient(null);
  setModalMode('create');
  setModalVisible(true);
};

const handleEditPatient = (patient: any) => {
  setSelectedPatient(patient);
  setModalMode('edit');
  setModalVisible(true);
};

const handleSavePatient = async (patientData: any) => {
  try {
    if (modalMode === 'create') {
      // Implementar criação
      await createPatientAPI(patientData);
    } else {
      // Implementar edição
      await updatePatientAPI(patientData);
    }
    setModalVisible(false);
  } catch (error) {
    console.error('Erro ao salvar:', error);
  }
};
```

### 4. Render do Modal

```tsx
<PatientModal
  visible={modalVisible}
  onClose={() => setModalVisible(false)}
  onSave={handleSavePatient}
  patient={selectedPatient}
  mode={modalMode}
/>
```

## 📝 Campos do Formulário

### Obrigatórios
- **Nome** - Nome da gestante
- **Data de nascimento** - Formato DD/MM/AAAA
- **DPP** - Data Provável do Parto (DD/MM/AAAA)

### Opcionais
- **Sobrenome** - Sobrenome da gestante
- **Telefone** - Formato automático (XX) XXXXX-XXXX
- **Endereço** - Endereço completo
- **Dias de assistência pré DPP** - Padrão: 15 dias
- **Dias de assistência pós DPP** - Padrão: 7 dias
- **Observações** - Campo de texto livre
- **Cor** - Seletor com 10 cores predefinidas

## 🎨 Formatação Automática

### Telefone
- Input: `11999999999`
- Output: `(11) 99999-9999`

### Data
- Input: `15032025`
- Output: `15/03/2025`

## ✅ Validações

- Nome não pode estar vazio
- Data de nascimento deve estar no formato DD/MM/AAAA
- DPP deve estar no formato DD/MM/AAAA
- Telefone (quando preenchido) deve estar no formato correto

## 🚀 Exemplo Completo

Veja o arquivo `src/app/test-modal.tsx` para um exemplo completo de implementação.

## 📱 Teste da Funcionalidade

1. Abra o app
2. Navegue para a tela de dados
3. Clique no botão "+" no canto superior direito
4. O modal irá aparecer com animação suave
5. Preencha os campos e teste a validação
6. Salve ou cancele para ver a animação de fechamento

## 🎯 Integração com API

Para integrar com sua API, substitua as funções `handleSavePatient` pelas chamadas reais:

```tsx
const handleSavePatient = async (patientData: any) => {
  try {
    if (modalMode === 'create') {
      const response = await patientsService.create(patientData);
      // Atualizar lista de pacientes
    } else {
      const response = await patientsService.update(patientData.id, patientData);
      // Atualizar lista de pacientes
    }
    setModalVisible(false);
  } catch (error) {
    Alert.alert('Erro', 'Não foi possível salvar a paciente.');
  }
};
```

## 🔧 Customizações

### Alterar altura do modal
```tsx
const MODAL_HEIGHT = SCREEN_HEIGHT * 0.9; // 90% em vez de 80%
```

### Adicionar mais cores
```tsx
const COLORS = [
  '#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6',
  '#1abc9c', '#e67e22', '#34495e', '#e91e63', '#607d8b',
  '#ff6b6b', '#4ecdc4', // Novas cores
];
```

### Modificar animações
```tsx
translateY.value = withSpring(0, {
  damping: 15, // Mais/menos bounce
  stiffness: 100, // Velocidade da animação
});
```