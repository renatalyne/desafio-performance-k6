# Desafio de Performance com k6 — E-commerce API

Projeto de automação de testes de performance da E-commerce Performance Lab API, desenvolvido em JavaScript com k6. O objetivo é validar o comportamento da API sob diferentes perfis de carga, medir latência, throughput e taxa de erros e identificar operações que excedem os Service Level Objectives (SLOs).

API original: [E-commerce Performance Lab API](https://github.com/tiagotaq/ecommerce_performance_lab_api). A aplicação utiliza Node.js, Express e armazenamento em memória, sem banco de dados externo. Os dados iniciais são recriados a cada inicialização.

## 1. Tecnologias e pré-requisitos

- Node.js 18 ou superior e npm (API).
- k6 (versão utilizada: 2.4.0).
- Git e terminal Bash (no Windows, Git Bash).
- JavaScript, JSON, Swagger/OpenAPI, Jest e Supertest.

Verifique a instalação com `node --version`, `npm --version`, `git --version` e `k6 version`. Consulte a [instalação do k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) caso necessário.

## 2. Instalação e inicialização

Clone este repositório utilizando a URL disponível no botão **Code** do GitHub e abra sua pasta. Em um terminal, execute:

git clone https://github.com/renatalyne/desafio-performance-k6.git
cd desafio-performance-k6

```bash
npm install
npm start
```

Mantenha esse terminal aberto durante os testes. Em outro terminal, na raiz do projeto, verifique a disponibilidade:

```bash
curl http://localhost:3000/status
```

A resposta deve apresentar `status: ok`. A documentação interativa está em [Swagger UI](http://localhost:3000/api-docs), e a especificação JSON em `/api-docs/openapi.json`.

Para executar os testes funcionais originais da API (Jest e Supertest), utilize `npm test`. Para iniciar a API com reinício automático, utilize `npm run dev`.

## 3. Estrutura dos testes

```text
├── docs/
│   └── evidencias-testes-performance.pdf
├── test/k6/
│   ├── config/
│   │   ├── environment.js
│   │   └── load-profiles.js
│   ├── fixtures/
│   │   └── products.json
│   ├── helpers/
│   │   ├── dataGenerator.js
│   │   ├── metrics.js
│   │   └── requests/
│   │       ├── getAuthenticatedUser.js
│   │       ├── getProductById.js
│   │       ├── getProducts.js
│   │       ├── getProductStock.js
│   │       ├── getSearchProducts.js
│   │       ├── getStatus.js
│   │       ├── postLogin.js
│   │       └── postRegister.js
│   ├── tests/
│   │   ├── smoke.test.js
│   │   ├── auth.test.js
│   │   ├── products.test.js
│   │   ├── closed-model.test.js
│   │   └── open-model.test.js
│   └── executions/
│       ├── dashboards/
│       ├── logs/
│       └── historical/
│           ├── dashboards/
│           └── logs/
├── package.json
└── README.md
```

Os arquivos em `config` centralizam configurações; `fixtures` contém a massa externa; `helpers` reúne funções reutilizáveis; `tests` contém os cenários; `executions` armazena resultados definitivos e históricos.

## 4. Cenários de teste

| Cenário | Objetivo | Carga |
|---|---|---|
| Smoke Test | Verificar disponibilidade da API | 1 VU, 10 s |
| Autenticação | Cadastrar usuário, obter token e consultar rota protegida | 1 VU, 10 s, além do setup |
| Products Baseline | Estabelecer referência de desempenho | 1 VU, 30 s |
| Closed Model | Avaliar desempenho com concorrência controlada | Até 20 VUs, 180 s |
| Open Model | Avaliar desempenho com taxa de chegada controlada | Até 15 iterações/s, 180 s |

O cenário de produtos realiza cinco requisições sequenciais por iteração: listagem (`GET /products`), filtragem (`GET /products?search=...`), consulta por ID (`GET /products/:id`), estoque (`GET /products/:id/stock`) e pesquisa (`GET /search/products?q=...`). Os três cenários de produtos reutilizam o mesmo fluxo.

## 5. Conceitos implementados

Os links abaixo apontam para os arquivos e linhas da implementação.

### 5.1. Ramp-up e Ramp-down

Ramp-up é o aumento gradual da carga; Ramp-down é sua redução gradual. Foram implementados com `stages`, evitando iniciar e encerrar o teste abruptamente.

- [load-profiles.js, linhas 7–12](test/k6/config/load-profiles.js#L7-L12): modelo fechado, 0 → 5 → 20 VUs, sustentação e retorno a zero.
- [load-profiles.js, linhas 20–32](test/k6/config/load-profiles.js#L20-L32): modelo aberto, 2 → 5 → 10 → 15 iterações/s, sustentação e retorno a zero.

### 5.2. User Think Time

Intervalo que simula o tempo de reflexão do usuário entre interações. Utiliza `sleep(1)` ao final da iteração de Smoke, autenticação, Baseline e Closed Model. No Open Model, o intervalo é desativado para não ocupar VUs desnecessariamente enquanto a taxa de chegada é controlada pelo executor.

Implementação: [smoke.test.js, linha 33](test/k6/tests/smoke.test.js#L33), [auth.test.js, linha 88](test/k6/tests/auth.test.js#L88), [products.test.js, linhas 126–134](test/k6/tests/products.test.js#L126-L134), [closed-model.test.js, linhas 16–20](test/k6/tests/closed-model.test.js#L16-L20) e [open-model.test.js, linhas 20–24](test/k6/tests/open-model.test.js#L20-L24).

### 5.3. Checks

Validações realizadas sobre as respostas. São verificados códigos HTTP, disponibilidade da API, presença do token, listas não vazias e correspondência do ID retornado. Um check isolado não encerra o teste; o threshold `checks: ['rate==1']` exige 100% de sucesso.

Implementação: [smoke.test.js, linhas 24–31](test/k6/tests/smoke.test.js#L24-L31), [auth.test.js, linhas 37–69](test/k6/tests/auth.test.js#L37-L69) e [83–86](test/k6/tests/auth.test.js#L83-L86), [products.test.js, linhas 63–124](test/k6/tests/products.test.js#L63-L124). As consultas de estoque e pesquisa verificam o status HTTP, não todo o conteúdo funcional da resposta.

### 5.4. Thresholds

Critérios de aprovação ou reprovação baseados nas métricas agregadas. O projeto utiliza tempo médio de até 400 ms, taxa de erros de até 1% e 100% de checks aprovados. Nos cenários de produtos também exige zero erros 4xx e de transporte; no Open Model exige zero Dropped Iterations.

Implementação: [smoke.test.js, linhas 9–17](test/k6/tests/smoke.test.js#L9-L17), [auth.test.js, linhas 12–28](test/k6/tests/auth.test.js#L12-L28), [products.test.js, linhas 21–47](test/k6/tests/products.test.js#L21-L47), [closed-model.test.js, linha 13](test/k6/tests/closed-model.test.js#L13) e [open-model.test.js, linhas 13–17](test/k6/tests/open-model.test.js#L13-L17).

### 5.5. Geração dinâmica de dados únicos

A função `gerarUsuario()` utiliza `crypto.randomUUID()` para compor nome e e-mail de cadastro, tornando extremamente improvável a repetição entre execuções. A senha é fixa e exclusiva para teste. Um usuário é criado por execução do cenário de autenticação, no setup, e não por iteração.

Implementação: [dataGenerator.js, linhas 1–12](test/k6/helpers/dataGenerator.js#L1-L12) e [auth.test.js, linhas 33–44](test/k6/tests/auth.test.js#L33-L44). Duas execuções consecutivas concluíram os cadastros com sucesso; os logs não exibem os e-mails gerados.

### 5.6. Reaproveitamento de dados de outra request (Correlation)

O token retornado por `POST /auth/login` é extraído com `loginResponse.json('token')`, validado, retornado pelo setup e reutilizado em `GET /auth/me` no cabeçalho `Authorization: Bearer`.

Implementação: [auth.test.js, linhas 46–81](test/k6/tests/auth.test.js#L46-L81) e [getAuthenticatedUser.js, linhas 4–16](test/k6/helpers/requests/getAuthenticatedUser.js#L4-L16).

### 5.7. Variáveis de ambiente

A URL base é configurável por `__ENV.BASE_URL`, com valor padrão `http://localhost:3000`. Assim, é possível alterar o endereço da API sem modificar os scripts.

Implementação: [environment.js, linhas 1–2](test/k6/config/environment.js#L1-L2). Exemplo: `k6 run -e BASE_URL=http://localhost:3000 test/k6/tests/smoke.test.js`.

### 5.8. Data Driven Testing (DDT) com SharedArray

A massa externa JSON contém dez registros com ID, termo de pesquisa, página e limite. `SharedArray` carrega a massa no contexto de inicialização e permite seu compartilhamento entre VUs. O índice `exec.scenario.iterationInTest % produtos.length` percorre os registros de forma cíclica.

Implementação: [products.json, linhas 2–63](test/k6/fixtures/products.json#L2-L63), [products.test.js, linhas 12–15](test/k6/tests/products.test.js#L12-L15) e [50–53](test/k6/tests/products.test.js#L50-L53).

### 5.9. Função setup()

Executada uma vez antes das iterações do cenário de autenticação. Gera o usuário, realiza o cadastro e login, valida o token e retorna os dados necessários à função principal. Falhas na preparação interrompem a execução por meio de `throw new Error`.

Implementação: [auth.test.js, linhas 31–75](test/k6/tests/auth.test.js#L31-L75).

### 5.10. Custom Metrics

Métricas personalizadas complementam as métricas nativas do k6 e são registradas com a tag `endpoint`.

| Métrica | Tipo | Finalidade |
|---|---|---|
| `application_errors` | Rate | Proporção de respostas HTTP 5xx |
| `application_error_count` | Counter | Quantidade de respostas HTTP 5xx |
| `endpoint_duration` | Trend | Distribuição dos tempos de resposta |
| `client_errors` | Rate | Proporção de respostas HTTP 4xx |
| `transport_errors` | Rate | Proporção de respostas com status 0 |

Implementação: [metrics.js, linhas 1–16](test/k6/helpers/metrics.js#L1-L16) e [18–46](test/k6/helpers/metrics.js#L18-L46). As chamadas de `registrarMetricas` estão em [products.test.js, linhas 61–119](test/k6/tests/products.test.js#L61-L119). Respostas 4xx inesperadas também podem indicar defeitos da aplicação e devem ser investigadas separadamente.

### 5.11. Closed Model

O executor `ramping-vus` controla a quantidade de usuários virtuais simultâneos. Cada VU inicia uma nova iteração após concluir a anterior, incluindo o User Think Time. A taxa de iterações depende da duração do fluxo.

| Intervalo | VUs |
|---|---|
| 0–30 s | 0 → 5 |
| 30–60 s | 5 → 20 |
| 60–150 s | 20 |
| 150–180 s | 20 → 0 |

Implementação: [load-profiles.js, linhas 2–15](test/k6/config/load-profiles.js#L2-L15) e [closed-model.test.js, linhas 8–20](test/k6/tests/closed-model.test.js#L8-L20).

### 5.12. Open Model e Throughput

O executor `ramping-arrival-rate` controla a taxa de início das iterações independentemente da duração das anteriores, desde que existam VUs disponíveis. Foram pré-alocados 70 VUs, com limite de 100, e removido o Think Time. O pico configurado de 15 iterações/s equivale nominalmente a 75 requisições/s, considerando cinco requisições por iteração; o throughput efetivamente medido é informado por `http_reqs` por segundo.

| Intervalo | Iterações/s |
|---|---|
| 0–30 s | 2 → 5 |
| 30–60 s | 5 → 10 |
| 60–90 s | 10 → 15 |
| 90–150 s | 15 |
| 150–180 s | 15 → 0 |

Implementação: [load-profiles.js, linhas 17–35](test/k6/config/load-profiles.js#L17-L35) e [open-model.test.js, linhas 8–24](test/k6/tests/open-model.test.js#L8-L24). O threshold `dropped_iterations: ['count==0']` verifica que nenhuma iteração programada foi descartada.

### 5.13. Modularização

As requisições HTTP foram separadas em oito arquivos reutilizáveis em `helpers/requests`, com funções parametrizadas e exportação padrão. Configuração, geração de dados e métricas também foram separadas. O fluxo `executarCenarioProdutos()` é compartilhado pelos modelos aberto e fechado.

Exemplos: [getProducts.js, linhas 4–20](test/k6/helpers/requests/getProducts.js#L4-L20), [postLogin.js, linhas 4–23](test/k6/helpers/requests/postLogin.js#L4-L23), [products.test.js, linhas 5–10](test/k6/tests/products.test.js#L5-L10) e [50–134](test/k6/tests/products.test.js#L50-L134), [closed-model.test.js, linhas 1–6](test/k6/tests/closed-model.test.js#L1-L6) e [open-model.test.js, linhas 1–6](test/k6/tests/open-model.test.js#L1-L6).

## 6. Execução e geração de evidências

Execute na raiz do projeto, com a API em funcionamento. Os comandos abaixo utilizam Git Bash.

```bash
mkdir -p test/k6/executions/{logs,dashboards}
set -o pipefail

k6 run -e BASE_URL=http://localhost:3000 test/k6/tests/smoke.test.js \
  2>&1 | tee test/k6/executions/logs/smoke-result.txt

k6 run -e BASE_URL=http://localhost:3000 test/k6/tests/auth.test.js \
  2>&1 | tee test/k6/executions/logs/auth-run-01.txt

k6 run -e BASE_URL=http://localhost:3000 test/k6/tests/auth.test.js \
  2>&1 | tee test/k6/executions/logs/auth-run-02.txt
```

Para os cenários de produtos, habilite o k6 Web Dashboard e exporte o HTML:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PERIOD=2s \
K6_WEB_DASHBOARD_EXPORT=test/k6/executions/dashboards/products-baseline.html \
k6 run -e BASE_URL=http://localhost:3000 test/k6/tests/products.test.js \
  2>&1 | tee test/k6/executions/logs/products-baseline-result.txt

K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PERIOD=2s \
K6_WEB_DASHBOARD_EXPORT=test/k6/executions/dashboards/closed-model.html \
k6 run -e BASE_URL=http://localhost:3000 test/k6/tests/closed-model.test.js \
  2>&1 | tee test/k6/executions/logs/closed-model-result.txt

K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PERIOD=2s \
K6_WEB_DASHBOARD_EXPORT=test/k6/executions/dashboards/open-model.html \
k6 run -e BASE_URL=http://localhost:3000 test/k6/tests/open-model.test.js \
  2>&1 | tee test/k6/executions/logs/open-model-result.txt
```

Execute os cenários separadamente. Os comandos sobrescrevem os arquivos de resultados com os mesmos nomes; preserve os relatórios originais antes de repetir os testes, se necessário. O dashboard pode ser acompanhado em `http://127.0.0.1:5665` durante a execução e o HTML pode ser aberto posteriormente no navegador.

**Atenção:** o k6 retorna código de saída diferente de zero quando um threshold é ultrapassado. Isso é um resultado esperado nos cenários que evidenciam degradação de performance, não necessariamente uma falha de execução do script.

## 7. Service Level Objectives (SLOs) e métricas

| Critério | Meta |
|---|---|
| Latência média por operação | ≤ 400 ms |
| Taxa de erros da aplicação por operação (produtos) | ≤ 1% |
| Taxa de falhas HTTP (Smoke e autenticação) | ≤ 1% |
| Checks | 100% |
| Erros 4xx e de transporte (produtos) | 0% |
| Dropped Iterations (Open Model) | 0 |

As métricas nativas `http_req_duration`, `http_req_failed`, `http_reqs`, `iterations` e `dropped_iterations` permitem acompanhar duração, falhas, throughput e execução da carga. O percentil 95 (P95) indica o tempo abaixo do qual se encontram aproximadamente 95% das observações. O threshold de latência deste projeto utiliza a média, não o P95.

## 8. Resultados das execuções definitivas

Execuções locais realizadas em 08/12/2026.

| Cenário | Iterações | Requisições | Checks | Thresholds | Média |
|---|---:|---:|---:|---:|---:|
| Smoke | 10 | 10 | 20/20 | 3/3 | 0,91 ms |
| Autenticação 01 | 10 | 12 | 13/13 | 5/5 | 5,07 ms |
| Autenticação 02 | 10 | 12 | 13/13 | 5/5 | 5,59 ms |
| Baseline | 26 | 130 | 208/208 | 18/18 | 37,07 ms |
| Closed Model | 1.352 | 6.760 | 10.816/10.816 | 16/18 | 177,27 ms |
| Open Model | 1.829 | 9.145 | 14.632/14.632 | 13/19 | 486,10 ms |

Todos os cenários apresentaram 100% de checks aprovados e zero falhas HTTP. O Open Model apresentou zero Dropped Iterations. O throughput médio dos cenários de produtos foi de 4,21, 37,53 e 50,80 req/s, respectivamente.

### 8.1. Latência média por operação

| Operação | Baseline | Closed Model | Open Model |
|---|---:|---:|---:|
| Listagem | 58,36 ms | 217,24 ms | **569,87 ms** |
| Filtragem | 64,91 ms | 212,01 ms | **563,67 ms** |
| Consulta por ID | 0,75 ms | 2,46 ms | 1,37 ms |
| Estoque | 0,48 ms | 0,79 ms | 0,79 ms |
| Pesquisa | 60,85 ms | **453,85 ms** | **≈ 1.290 ms** |

Valores em negrito excedem o SLO de 400 ms.

### 8.2. Evidências de degradação de performance

- `GET /products?page=1&limit=20`: média de 569,87 ms e P95 de 812,92 ms no Open Model.
- `GET /search/products?q=Notebook%20Pro%2015&page=1&limit=20`: média aproximada de 1.290 ms e P95 de 2.010 ms no Open Model.

Cada operação recebeu 1.829 requisições no Open Model, distribuídas conforme o fluxo e a massa de teste. Os valores representam a operação agregada, não somente os exemplos de URL. A filtragem também excedeu o SLO, mas utiliza a mesma rota `/products`. Os seis thresholds de duração reprovados no Open Model correspondem a três operações monitoradas pelas métricas nativa e customizada. Não houve erros HTTP ou erros da aplicação nessas execuções.

A API e o gerador de carga foram executados na mesma máquina. Os resultados demonstram degradação sob os perfis testados, mas não comprovam a causa raiz nem representam capacidade de produção. Os perfis de carga são diferentes e não permitem concluir que um modelo seja intrinsecamente mais eficiente que o outro.

## 9. Evidências e relatórios

| Cenário | Log | Web Dashboard |
|---|---|---|
| Smoke | [TXT](test/k6/executions/logs/smoke-result.txt) | — |
| Autenticação 01 | [TXT](test/k6/executions/logs/auth-run-01.txt) | — |
| Autenticação 02 | [TXT](test/k6/executions/logs/auth-run-02.txt) | — |
| Baseline | [TXT](test/k6/executions/logs/products-baseline-result.txt) | [HTML](test/k6/executions/dashboards/products-baseline.html) |
| Closed Model | [TXT](test/k6/executions/logs/closed-model-result.txt) | [HTML](test/k6/executions/dashboards/closed-model.html) |
| Open Model | [TXT](test/k6/executions/logs/open-model-result.txt) | [HTML](test/k6/executions/dashboards/open-model.html) |

[Relatório de evidências de testes de performance (PDF)](docs/evidencias-testes-performance.pdf).

Os resultados anteriores à reorganização do projeto estão em [executions/historical](test/k6/executions/historical/), separados das execuções definitivas. Para visualizar os dashboards HTML interativos, baixe os arquivos e abra-os no navegador.
