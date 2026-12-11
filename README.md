# FrotaLog — Sistema de Controle de Frota Logística

## Identificação acadêmica

| | |
|---|---|
| Instituição | CEUB — Campus Asa Norte |
| Aluno | Luiz Felipe Gonçalves dos Santos Palharo |
| RA | 22652036 |
| Professor | Gilberto Hiragi |
| Disciplina | Desenvolvimento de Interfaces |
| Trabalho | Projeto Integrador Final — Tema 6 |

## Sobre o projeto

O FrotaLog é uma aplicação web desenvolvida para o gerenciamento de veículos e entregas de uma operação logística. O sistema simula uma central de monitoramento, permitindo cadastrar, consultar, editar e excluir registros, acompanhar a situação da frota e visualizar indicadores por meio de gráficos dinâmicos.

O objetivo é aplicar os conhecimentos adquiridos na disciplina de Desenvolvimento de Interfaces, integrando formulários, estilização, manipulação do DOM, consumo de API REST e visualização de dados em uma interface responsiva.

## Funcionalidades

- Cadastro, consulta, edição e exclusão de veículos e entregas (CRUD).
- Busca de veículos por placa, modelo, motorista ou status.
- Validação do formato das placas tradicionais e Mercosul.
- Identificação dos veículos disponíveis, em trânsito e em manutenção.
- Destaque visual para veículos em manutenção utilizando a classe CSS `.erro`.
- Seleção de veículos agrupados por status no formulário de entregas.
- Relacionamento entre veículos e entregas pelo campo `veiculoId`.
- Cards de entregas com destino e prazo alinhados por Flexbox.
- Dashboard com indicadores, gráfico de pizza por status da frota e gráfico de barras com o valor das cargas por destino.
- Atualização periódica dos dados a cada 30 segundos.
- Armazenamento dos registros na nuvem pelo MockAPI.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura semântica, formulários e tabelas |
| CSS3 | Estilização, cards, Flexbox e responsividade |
| JavaScript | Manipulação do DOM, eventos e lógica do sistema |
| MockAPI | API REST e persistência dos registros |
| Apache ECharts | Gráficos e indicadores visuais |
| GitHub Pages | Hospedagem estática da aplicação |

## Estrutura do projeto

```text
frotalog/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

## Estrutura da API

O MockAPI utiliza dois recursos. O campo `id` é gerado automaticamente.

### Veículos (`veiculos`)

| Campo | Tipo | Descrição |
|---|---|---|
| id | String | Identificador do veículo |
| placa | String | Placa do veículo |
| modelo | String | Modelo do veículo |
| motorista | String | Nome do motorista |
| status | String | Disponível, Em Trânsito ou Manutenção |

### Entregas (`entregas`)

| Campo | Tipo | Descrição |
|---|---|---|
| id | String | Identificador da entrega |
| veiculoId | String | Identificador do veículo vinculado |
| destino | String | Cidade/UF de destino |
| valor_carga | Number | Valor da carga em reais |
| prazo | String | Data limite no formato AAAA-MM-DD |

### Operações CRUD

| Método HTTP | Operação |
|---|---|
| GET | Consultar registros |
| POST | Cadastrar registros |
| PUT | Atualizar registros |
| DELETE | Excluir registros |

## Como executar

1. Crie um projeto em [MockAPI](https://mockapi.io/) com os recursos `veiculos` e `entregas` e os campos descritos acima.
2. Remova os registros aleatórios, caso existam.
3. Abra `js/app.js` e substitua `COLE_A_URL_DO_MOCKAPI_AQUI` pela URL base do projeto, sem o nome do recurso.
4. Abra a pasta no Visual Studio Code e execute `index.html` com a extensão Live Server.
5. Cadastre os veículos antes de cadastrar as entregas.

## Publicação no GitHub Pages

Envie os arquivos do projeto para a raiz de um repositório no GitHub. Em **Settings > Pages**, selecione **Deploy from a branch**, escolha a branch `main` e a pasta `/ (root)`. Salve a configuração e utilize o endereço disponibilizado pelo GitHub.

## Conteúdos aplicados da disciplina

- Tutorial 05 — Formulários II: validação com `pattern` e agrupamento de opções com `optgroup`.
- Tutorial 06 — JavaScript: eventos e manipulação do DOM.
- Tutorial 07 — Estilização: CSS e cards.
- Aula 08 — Layout: Flexbox e organização da interface.
- Tutorial 12 — CRUD com MockAPI: requisições GET, POST, PUT e DELETE.
- Tutorial 13 — Dashboard com ECharts: tratamento e representação gráfica dos dados.

## Considerações finais

O FrotaLog demonstra a integração entre uma interface web e uma API REST, aplicando os conceitos estudados em sala de aula a um cenário de logística. O monitoramento é simulado por consultas periódicas à API, sem rastreamento GPS. Por se tratar de um projeto acadêmico sem autenticação implementada, devem ser utilizados apenas dados fictícios.

---

Projeto acadêmico desenvolvido por **Luiz Felipe Gonçalves dos Santos Palharo** — CEUB, Campus Asa Norte — 2026.
