# PregnaTrack - Casos de Uso do Aplicativo Mobile (Frontend)

## 1. ATORES DO SISTEMA

### Ator Principal
- **Médico/Profissional de Saúde**: Usuário principal que gerencia pacientes gestantes

## 2. CASOS DE USO POR CATEGORIA

### 2.1 AUTENTICAÇÃO E CONTA

#### UC001 - Fazer Login
**Ator**: Médico
**Descrição**: Médico acessa o aplicativo com email e senha
**Fluxo Principal**:
1. Médico abre o aplicativo
2. Médico insere email e senha
3. Médico clica em "Entrar"
4. Sistema valida credenciais localmente
5. Sistema navega para tela principal (lista de pacientes)

**Fluxo Alternativo**:
- 3a. Dados inválidos: Sistema exibe mensagem de erro
- 3b. Médico clica "Esqueceu senha": Sistema abre tela de recuperação

#### UC002 - Criar Conta
**Ator**: Médico
**Descrição**: Novo médico cria conta no aplicativo
**Fluxo Principal**:
1. Médico clica em "Criar conta"
2. Médico preenche formulário (nome, email, senha, confirmação)
3. Sistema valida dados localmente
4. Médico clica "Cadastrar"
5. Sistema exibe confirmação de cadastro

#### UC003 - Recuperar Senha
**Ator**: Médico
**Descrição**: Médico solicita redefinição de senha
**Fluxo Principal**:
1. Médico clica "Esqueceu senha"
2. Sistema exibe instruções para envio de email
3. Médico clica "Enviar email agora"
4. Sistema abre cliente de email com template pré-preenchido

#### UC004 - Alterar Senha
**Ator**: Médico
**Descrição**: Médico altera sua senha atual
**Fluxo Principal**:
1. Médico acessa Configurações
2. Médico clica "Alterar Senha"
3. Médico preenche senha atual e nova senha
4. Sistema valida dados localmente
5. Médico confirma alteração

#### UC005 - Fazer Logout
**Ator**: Médico
**Descrição**: Médico sai do aplicativo
**Fluxo Principal**:
1. Médico acessa Configurações
2. Médico clica "Sair da Conta"
3. Sistema exibe confirmação
4. Médico confirma logout
5. Sistema limpa dados locais e retorna ao login

### 2.2 GERENCIAMENTO DE PACIENTES

#### UC006 - Visualizar Lista de Pacientes
**Ator**: Médico
**Descrição**: Médico visualiza todas suas pacientes
**Fluxo Principal**:
1. Médico acessa aba "Lista" (tela principal)
2. Sistema exibe lista de pacientes com informações resumidas
3. Sistema mostra idade gestacional calculada automaticamente
4. Sistema exibe status de cada paciente (cores e ícones)

#### UC007 - Buscar Pacientes
**Ator**: Médico
**Descrição**: Médico busca paciente por nome
**Fluxo Principal**:
1. Médico digita nome no campo de busca
2. Sistema filtra lista em tempo real (debounce 500ms)
3. Sistema exibe resultados correspondentes

#### UC008 - Filtrar Pacientes por Status
**Ator**: Médico
**Descrição**: Médico filtra pacientes por status da gestação
**Fluxo Principal**:
1. Médico clica nos botões de filtro
2. Médico seleciona filtro desejado:
   - Todos
   - Em acompanhamento
   - Pós-parto ativo
   - Concluído
3. Sistema aplica filtro e atualiza lista

#### UC009 - Cadastrar Nova Paciente
**Ator**: Médico
**Descrição**: Médico adiciona nova paciente ao sistema
**Fluxo Principal**:
1. Médico clica no botão "+" (FAB)
2. Sistema abre modal de cadastro
3. Médico preenche dados obrigatórios:
   - Nome completo
   - Data Provável do Parto (DPP)
   - Dias de assistência pré e pós DPP
4. Médico preenche dados opcionais:
   - Data de nascimento
   - Telefone
   - Nome do bebê
   - Paridade
   - Cor personalizada
   - Observações
   - Status da gestação
5. Médico clica "Salvar"
6. Sistema valida dados localmente
7. Sistema agenda notificações automaticamente
8. Sistema fecha modal e atualiza lista

**Fluxos Alternativos**:
- 3a. DPP por cálculo: Médico informa DUM, sistema calcula DPP pela Regra de Naegele
- 6a. Dados inválidos: Sistema exibe erros nos campos

#### UC010 - Editar Dados de Paciente
**Ator**: Médico
**Descrição**: Médico altera informações de paciente existente
**Fluxo Principal**:
1. Médico clica no item da paciente na lista
2. Sistema abre modal em modo edição
3. Sistema pré-preenche campos com dados atuais
4. Médico altera dados desejados
5. Médico clica "Salvar"
6. Sistema valida alterações
7. Sistema reagenda notificações se DPP mudou
8. Sistema atualiza lista

#### UC011 - Excluir Paciente
**Ator**: Médico
**Descrição**: Médico remove paciente do sistema
**Fluxo Principal**:
1. Médico clica no botão "..." da paciente
2. Médico seleciona "Excluir"
3. Sistema exibe confirmação com nome da paciente
4. Médico confirma exclusão
5. Sistema cancela notificações da paciente
6. Sistema remove da lista
7. Sistema exibe confirmação de sucesso

#### UC012 - Configurar Períodos de Assistência
**Ator**: Médico
**Descrição**: Médico define dias de acompanhamento pré e pós-parto
**Fluxo Principal**:
1. Durante cadastro/edição de paciente
2. Médico define "Dias de assistência pré DPP"
3. Médico define "Dias de assistência pós DPP"
4. Médico pode usar valores negativos para casos especiais
5. Médico usa toggle -/+ para alterar sinal
6. Sistema mostra explicação do que cada valor significa

### 2.3 CÁLCULOS E DATAS

#### UC013 - Calcular DPP pela DUM
**Ator**: Médico
**Descrição**: Sistema calcula DPP automaticamente pela DUM
**Fluxo Principal**:
1. Durante cadastro de paciente
2. Médico clica "Calcular pela DUM"
3. Sistema abre modal de cálculo
4. Médico informa Data da Última Menstruação
5. Sistema aplica Regra de Naegele (DUM + 280 dias)
6. Sistema preenche campo DPP automaticamente

#### UC014 - Visualizar Idade Gestacional
**Ator**: Médico
**Descrição**: Sistema calcula e exibe idade gestacional atual
**Fluxo Principal**:
1. Sistema calcula automaticamente para cada paciente
2. Sistema exibe na lista: "X semanas e Y dias"
3. Sistema atualiza cálculo diariamente
4. Sistema usa DPP como base (280 dias totais)

#### UC015 - Verificar Status Automático
**Ator**: Sistema
**Descrição**: Sistema determina status baseado em datas e períodos
**Fluxo Principal**:
1. Sistema verifica diariamente cada paciente
2. Sistema determina se está em:
   - Período pré-natal (antes do período de assistência)
   - Período de assistência pré-parto
   - Período pós-parto ativo
   - Fora do período de acompanhamento
3. Sistema auto-completa pacientes quando período termina

### 2.4 CALENDÁRIOS E VISUALIZAÇÕES

#### UC016 - Visualizar Calendário Mensal
**Ator**: Médico
**Descrição**: Médico visualiza pacientes em calendário
**Fluxo Principal**:
1. Médico acessa aba "Calendário"
2. Sistema exibe calendário do mês atual
3. Sistema marca dias com pontos coloridos por paciente
4. Sistema exibe legenda com pacientes do mês
5. Médico pode navegar entre meses

#### UC017 - Ver Detalhes do Dia
**Ator**: Médico
**Descrição**: Médico visualiza pacientes de um dia específico
**Fluxo Principal**:
1. Médico clica em um dia no calendário
2. Sistema abre pop-up com detalhes do dia
3. Sistema exibe pacientes separadas por categoria:
   - Em atendimento (dentro do período)
   - DPP prevista (data provável do parto)
4. Sistema mostra informações de cada paciente
5. Médico pode editar paciente diretamente do pop-up

#### UC018 - Visualizar Agenda Semanal
**Ator**: Médico
**Descrição**: Médico visualiza períodos de atendimento como eventos
**Fluxo Principal**:
1. Médico acessa "Agenda" (Big Calendar)
2. Sistema exibe eventos como barras coloridas
3. Cada evento representa período de assistência de uma paciente
4. Médico pode navegar por semanas/meses
5. Médico clica no evento para ver detalhes

### 2.5 NOTIFICAÇÕES PUSH

#### UC019 - Gerenciar Notificações
**Ator**: Médico
**Descrição**: Médico configura e visualiza notificações
**Fluxo Principal**:
1. Médico acessa Configurações
2. Médico clica "Gerenciar Notificações"
3. Sistema exibe lista de notificações agendadas
4. Sistema mostra estatísticas por tipo
5. Médico pode cancelar notificações individuais
6. Médico pode cancelar todas as notificações

#### UC020 - Receber Notificação de DPP
**Ator**: Sistema/Médico
**Descrição**: Sistema notifica sobre DPP próxima
**Fluxo Principal**:
1. Sistema agenda automaticamente ao cadastrar paciente
2. Sistema envia notificação 7 dias antes da DPP
3. Médico recebe push: "DPP de [Nome] está chegando em 7 dias!"
4. Médico pode tocar na notificação para abrir app

#### UC021 - Receber Notificação de Pós-Parto
**Ator**: Sistema/Médico
**Descrição**: Sistema notifica início do período pós-parto
**Fluxo Principal**:
1. Sistema agenda automaticamente
2. Sistema envia notificação no dia da DPP às 9h
3. Médico recebe push: "[Nome] entrou no período pós-parto"
4. Médico é alertado para início de acompanhamento pós-natal

#### UC022 - Receber Notificação de Auto-Conclusão
**Ator**: Sistema/Médico
**Descrição**: Sistema notifica sobre conclusão automática
**Fluxo Principal**:
1. Sistema verifica diariamente se período de assistência terminou
2. Sistema envia notificação quando acompanhamento é finalizado
3. Médico recebe push: "Acompanhamento de [Nome] foi automaticamente concluído"
4. Sistema marca paciente como "Concluída"

### 2.6 CONFIGURAÇÕES E PREFERÊNCIAS

#### UC023 - Configurar Tema
**Ator**: Médico/Sistema
**Descrição**: App adapta tema claro/escuro automaticamente
**Fluxo Principal**:
1. Sistema detecta preferência do sistema operacional
2. Sistema aplica tema claro ou escuro automaticamente
3. Todos os componentes se adaptam ao tema escolhido

#### UC024 - Atualizar Perfil
**Ator**: Médico
**Descrição**: Médico visualiza e gerencia informações do perfil
**Fluxo Principal**:
1. Médico acessa Configurações
2. Sistema exibe informações do perfil
3. Médico visualiza nome, email, data de cadastro
4. Médico pode alterar senha através do UC004

#### UC025 - Exportar/Backup de Dados
**Ator**: Médico
**Descrição**: Médico pode visualizar informações para backup manual
**Fluxo Principal**:
1. Médico acessa seção "Sobre" em Configurações
2. Sistema exibe informações do app e versão
3. Médico pode contactar suporte se necessário

### 2.7 INTERAÇÕES E FEEDBACK

#### UC026 - Refresh de Dados
**Ator**: Médico
**Descrição**: Médico atualiza dados puxando lista para baixo
**Fluxo Principal**:
1. Médico puxa lista de pacientes para baixo
2. Sistema exibe indicador de carregamento
3. Sistema recarrega dados mais recentes
4. Sistema atualiza lista e cálculos

#### UC027 - Busca Inteligente
**Ator**: Médico
**Descrição**: Sistema oferece busca com debounce para performance
**Fluxo Principal**:
1. Médico digita no campo de busca
2. Sistema aguarda 500ms após última digitação
3. Sistema aplica filtro nos nomes das pacientes
4. Sistema exibe resultados em tempo real
5. Sistema mantém outros filtros ativos

#### UC028 - Navegação por Abas
**Ator**: Médico
**Descrição**: Médico navega entre diferentes seções do app
**Fluxo Principal**:
1. Médico toca nas abas inferiores:
   - Lista (tela principal com pacientes)
   - Calendário (visualização mensal)
   - Dados (estatísticas - em desenvolvimento)
   - Configurações (perfil e ajustes)
2. Sistema mantém estado de cada aba
3. Sistema preserva posição da lista e filtros

#### UC029 - Estados de Loading
**Ator**: Sistema
**Descrição**: Sistema exibe feedback visual durante operações
**Fluxo Principal**:
1. Sistema exibe spinner durante carregamentos
2. Sistema exibe skeleton loading em listas
3. Sistema desabilita botões durante operações
4. Sistema exibe progresso em operações longas

#### UC030 - Tratamento de Erros
**Ator**: Sistema
**Descrição**: Sistema trata erros e exibe mensagens apropriadas
**Fluxo Principal**:
1. Sistema captura erros de validação, rede ou sistema
2. Sistema exibe alertas informativos ao usuário
3. Sistema oferece ações de retry quando apropriado
4. Sistema mantém estado consistente após erros

## 3. REGRAS DE NEGÓCIO (FRONTEND)

### Validações Locais:
- Email deve ter formato válido
- Senha deve ter mínimo 6 caracteres
- Telefone deve seguir padrão brasileiro (XX) XXXXX-XXXX
- Datas devem estar no formato DD/MM/AAAA
- Nome da paciente é obrigatório
- DPP é obrigatória

### Cálculos Automáticos:
- Idade gestacional: 280 dias totais - dias restantes para DPP
- Status automático baseado em datas e períodos configurados
- Regra de Naegele: DUM + 280 dias = DPP
- Auto-conclusão quando data atual > DPP + dias pós-parto

### Interface:
- Busca com debounce de 500ms para performance
- Pull-to-refresh em listas
- Estados de loading para todas operações
- Tema automático baseado no sistema operacional
- Validação em tempo real em formulários

### Notificações:
- Agendamento automático ao cadastrar/editar paciente
- Cancelamento automático ao excluir paciente
- Reagendamento quando DPP ou períodos mudam
- Notificações só funcionam em dispositivos físicos

### Persistência Local:
- Cache automático via React Query
- Token de autenticação em armazenamento seguro
- Invalidação de cache após mutações
- Sincronização automática quando online