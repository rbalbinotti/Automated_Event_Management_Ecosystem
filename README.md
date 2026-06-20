# Planejamento Estratégico: Dashboard Streamlit e Automação de Eventos
> **Foco:** Automação Inteligente e Painéis Analíticos para Gestão de Casas de Eventos (Thai House / River)

---

## 1. Arquitetura da Solução & Fluxo de Automação
A arquitetura do projeto baseia-se na centralização de dados provenientes de planilhas operacionais e na sua disponibilização automatizada em um dashboard analítico focado em tomadas de decisão de capacidade e faturamento.

│  Google Sheets Origem   │ ───>  │  Pipeline ETL Python  │ ───>  │  Gspread / Sincronia  │
│ (Prog_eventos_thai...)  ││ (arq_py.preprocessor) ││   (dadosDesde2018)     │

│ Dashboard Inteligente  │
│       Streamlit        │


### Componentes de Integração e Automação (Mapeados do Notebook):
* **Camada de Extração:** Conexão nativa via API do Google utilizando `gspread` e `gspread_pandas` (Leitura da planilha mestre `Prog_eventos_thai_house`, aba `Completa`).
* **Tratamento de Exceções de Credenciais:** Script de segurança automatizado para detectar `RefreshError` de tokens do Google, efetuando o reset forçado do diretório de configurações local (`.config/gspread_pandas/creds/`) caso a automação perca acesso.
* **Sincronização com Nuvem:** Exportação automática do DataFrame final processado para uma tabela consolidada no Google Drive (`dadosDesde2018`), que serve de fonte secundária e histórico de auditoria.

---

## 2. Regras de Negócio e Engenharia de Atributos
Para que o Dashboard Streamlit funcione de forma confiável, as seguintes regras extraídas do processamento original devem ser respeitadas rigorosamente:

* **Confiabilidade Histórica (Filtro Crítico):** * Os dados anteriores a **Abril de 2022** não possuem precisão operacional garantida.
  * *Recomendação para o Streamlit:* Incluir um aviso em tela ou um filtro padrão ativando apenas dados de `Abril/2022` em diante para análises preditivas ou gerenciais.
* **Categorização de Funil de Vendas (Mapeamento de Status):**
  * O pipeline transforma a coluna `etapa` em tipo categórico do Pandas (`category`) e gera de forma dinâmica a coluna `cod_etapa`. Isso permite a criação de filtros de funil de vendas (ex: *Orç. encaminhado*, *Negociação*, *Fechado*, *Não fechado*, *Realizado*).
* **Dimensões Temporais Injetadas:**
  * O painel se beneficiará das três colunas de engenharia de tempo criadas no ETL:
    * `ano_evento` (`%Y`)
    * `mes_evento` (`%b` abreviado em português usando locale `pt_BR`)
    * `dia_semana` (`%A` por extenso para análise de sazonalidade semanal)

---

## 3. Mapeamento da Base de Dados e Métricas Principais

### Colunas Chave para o Filtro do Streamlit:
* **Locais Monitorados (`local`):** `Thai house` e `River`.
* **Operadores Próprios (`resp`):** Identificação de responsáveis pelo evento/fechamento (ex: `Operador-01`, `Operador-02`).

### Métricas de Performance Finanças e Capacidade (KPIs de Cúpula):
O dashboard deve computar em tempo real as seguintes agregações calculadas pelo notebook:
1. **Total de Convidados Previstos (`total_convidados_previsto`):** Soma da capacidade comercial alocada.
2. **Total de Convidados Presentes (`total_convidados_presentes`):** Público real que compareceu ao evento.
3. **Faturamento Previsto (`valor_total_previsto`):** Receita estimada com base nos orçamentos enviados ou fechados.
4. **Faturamento Realizado (`valor_total_realizado`):** Receita real consolidada após a execução do evento (incluindo `valor_extra` e descontando variações do menu).

> *Nota de Análise do Notebook:* O faturamento mediano por evento historicamente gira em torno de **R$ 6.699,00**, com ticket médio geral de eventos realizados na casa principal ultrapassando os **R$ 9.100,00**, fornecendo um excelente baseline para alertas de metas no Streamlit.

---

## 4. Estrutura de Telas Proposta para o Dashboard Streamlit

Com base nos plots desenvolvidos via `Plotly` no ambiente de análise, a aplicação Streamlit será dividida de forma modular:

### 🏠 Aba 1: Painel Geral Operacional (Visão de Funil)
* **Filtros de Topo (`st.sidebar`):** Filtro de Ano Comercial, Filtro de Localização (Thai House vs River) e Filtro de Status Geral.
* **Visão Histórica de Volume:** Gráfico de colunas/histograma demonstrando a quantidade total de eventos distribuídos por ano (ex: demonstrando o crescimento volumétrico observado de 2022 a 2025).
* **Gráfico de Status Comercial:** Gráfico de barras agrupadas (`barmode='group'`) mostrando o status das negociações por mês para capturar sazonalidade de fechamentos.

### 📊 Aba 2: Comportamento de Capacidade & Sazonalidade
* **Gráficos de Rosca Gêmeos (Donut Charts):** Representação do percentual de eventos realizados conforme os dias da semana (`dia_semana`), divididos em dois quadrantes laterais (Thai House à esquerda, River à direita) utilizando a técnica de subplots com furos (`hole=0.7`).
  * *Insight do Código:* Mapeia a concentração de eventos em Quintas, Sextas e Sábados para planejamento de escala de staff.
* **Análise de Ocupação:** Histograma comparativo correlacionando a quantidade de convidados previstos em relação aos presentes.

### 💰 Aba 3: Painel de Faturamento e Análise Convolucional
* **Gráficos Analíticos de Histograma (`histnorm='percent'`):**
  * Concentração de eventos dividida por faixas de tamanho de público (Número de Convidados).
  * Distribuição percentual do Faturamento acumulado por faixas de público.
  * *Objetivo:* Identificar visualmente qual o tamanho de evento (ex: 20-30 convidados ou 40-50 convidados) que traz o maior retorno financeiro consolidado para o grupo.

### 📋 Aba 4: Relatório Consolidado Mensal (DataApps)
* **Tabela Dinâmica Interativa (`st.dataframe`):** Exibição da planilha gerencial com ordenação cronológica decrescente automática com base na `data_evento`.
* **Formatação Monetária Brasileira:** Injeção de lógica para exibição limpa das colunas: `resp`, `local`, `etapa`, `total_convidados_presentes`, `data_evento`, `empresa` e `valor_total_realizado`.
* **Linha de Totais Estática:** Inclusão automática de uma linha de rodapé calculando dinamicamente a soma das colunas numéricas (Capacidade Realizada e Receita Acumulada), substituindo valores nulos por espaços limpos (`fillna("")`).

---

