# NUTRIX — Plataforma Web de Gestão Nutricional e Saúde Digital

🔗 **Acesse a aplicação online:** [https://nutricao-iota.vercel.app/](https://nutricao-iota.vercel.app/)

O **NUTRIX** é uma aplicação web (*Single Page Application*) voltada ao planejamento alimentar, monitoramento antropométrico e apoio ao acompanhamento nutricional clínico. O sistema atende tanto usuários individuais quanto nutricionistas, integrando equações metabólicas oficiais, a Tabela Brasileira de Composição de Alimentos (TACO), visualização gráfica de evolução e inteligência artificial generativa.

---

## Principais Funcionalidades

### 1. Calculadora Clínica de TMB, TDEE e IMC
* **Múltiplos protocolos científicos:** suporte às equações **Harris-Benedict**, **Mifflin-St Jeor**, **FAO/OMS**, **Katch-McArdle** (quando informado o percentual de gordura corporal), **Schofield** e **Harris-Benedict Tradicional** (pediatria), além do **Protocolo do Ministério da Saúde para Gestantes** (com diferenciação para adolescentes/adultas e adicional calórico por trimestre gestacional).
* **Classificação de IMC:** cálculo e categorização automática do Índice de Massa Corporal.

### 2. Metas de Macronutrientes e Micronutrientes
* **Definição de objetivo calórico:** ajuste de déficit, manutenção ou superávit semanal (-500 kcal/dia a +500 kcal/dia).
* **Balanceamento automático de macros:** redistribuição proporcional de carboidratos, proteínas e gorduras mantendo a soma em 100%, com gráfico de pizza em tempo real do consumo calórico.
* **Estimativa de micronutrientes:** cálculo de metas diárias para 13 indicadores (fibras, açúcar, gorduras saturadas/trans, colesterol, sódio, potássio, ferro, cálcio, ômega 3 e vitaminas A, C e D) ajustados por idade, sexo e gestação.

### 3. Diário Alimentar Multidata e Hidratação
* **Base TACO integrada:** busca normalizada com *autocomplete* sobre a Tabela TACO (`public/taco.json`), somada ao cadastro de alimentos personalizados por usuário.
* **Registro completo por data:** organização em 5 refeições (Café da Manhã, Almoço, Lanche, Jantar e Ceia), cálculo proporcional por gramagem e relatório nutricional detalhado.
* **Controle de hidratação:** meta diária calculada por peso corporal (35 ml/kg) com barra de progresso e atalhos rápidos.

### 4. Inteligência Artificial e Entrada por Voz
* **NutriBot (Chat Contextual):** assistente nutricional alimentado com os dados biométricos, metas e consumo diário do paciente, com memória conversacional e registro automático de refeições a partir de linguagem natural (extração estruturada via XML).
* **Mágica IA:** estimativa automática de macronutrientes e micronutrientes em formato JSON a partir da descrição textual ou falada da refeição.
* **Ditado por voz:** integração nativa com a **Web Speech API** (`pt-BR`).

### 5. Evolução Antropométrica e Gestão de Consultório
* **Histórico e Gráficos:** registro temporal de peso e 9 medidas corporais (pescoço, peito, cintura, abdômen, braço, coxas e panturrilhas) plotados dinamicamente com **Chart.js**.
* **Painel "Meus Pacientes" (Perfil Nutricionista):** cadastro, busca, visualização e edição do planejamento alimentar e evolução de múltiplos pacientes.
* **Exportação e Relatórios:** geração de relatórios completos em **TXT**, planilhas em **CSV**, folha de estilos para impressão (`@media print`) e integração de envio de dados para **Google Sheets** via Google Apps Script.

---

## Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Front-end** | HTML5, CSS3 (Glassmorphism + Tema Claro/Escuro), JavaScript (ES Modules), Vite 8 |
| **Autenticação e Banco** | Firebase Authentication, Cloud Firestore (sincronização em tempo real via `onSnapshot`), Firebase Storage |
| **Visualização de Dados** | Chart.js, `chartjs-plugin-datalabels` |
| **Inteligência Artificial** | OpenAI API (`o3-mini`) e módulo compatível com Google Gemini API (`gemini-3.5-flash`) |
| **Recursos Web e Dados** | Web Speech API, Tabela TACO (JSON local), Google Apps Script |
| **Deploy** | Vercel |

---

## Estrutura do Projeto

```text
├── index.html          # Ponto de entrada e carregamento do Chart.js
├── package.json        # Dependências e scripts Vite
├── vite.config.js      # Configuração do servidor de desenvolvimento
├── public/
│   └── taco.json       # Base de dados da Tabela TACO
└── src/
    ├── main.js         # Lógica principal, autenticação, cálculos clínicos, IA e UI
    ├── firebase.js     # Inicialização do Firebase (Auth, Firestore e Storage)
    ├── openai.js       # Integração com a API da OpenAI
    ├── gemini.js       # Módulo alternativo de integração com a API Gemini
    └── style.css       # Estilização responsiva e temas (claro/escuro)
