# Arquitetura, Modelo de Dados e Decisões Técnicas — Scriptorium

## 1. Visão Geral da Arquitetura

O Scriptorium adota uma arquitetura **Local-First PWA** em HTML5, CSS3 e JavaScript ES Modules nativo, sem bundler obrigatório e sem dependência de servidores externos para operação cotidiana.

```
scriptorium/
├── index.html                    # Shell semântico da aplicação
├── manifest.webmanifest          # Manifesto PWA
├── sw.js                         # Service Worker (cache offline versionado)
├── PROJECT.md                    # Missão, inventário e requisitos
├── ROADMAP.md                    # Evolução incremental
├── docs/
│   └── ARQUITETURA.md            # Este documento (ADRs, esquema e limitações)
├── assets/
│   └── icon.svg                  # Emblema vetorial do Scriptorium
├── css/
│   ├── tokens.css                # Paleta editorial (Claro, Escuro, Leitura), tipografia e espaçamentos
│   ├── layout.css                # Navegação lateral, cabeçalho, grid responsivo
│   └── components.css            # Cartões editoriais, formulários, grafo, flashcards, modais
├── data/
│   ├── bible/
│   │   └── books-66.json         # Catálogo factual dos 66 livros (testamento, seção, capítulos)
│   ├── theology/
│   │   └── modules-12.json       # Taxonomia dos 12 módulos teológicos e espirituais históricos
│   ├── encyclopedia/
│   │   └── spiritual-themes.json # Taxonomia dos 10 temas centrais da vida espiritual
│   └── sources/
│       └── digital-libraries.json # Diretório curado de bibliotecas digitais legítimas e licenças abertas
└── js/
    ├── app.js                    # Bootstrap, roteador hash, estado global, tema e SW
    ├── core/
    │   ├── db.js                 # Camada IndexedDB (ScriptoriumDB v1) + migrações seguras
    │   ├── sm2.js                # Algoritmo de repetição espaçada SM-2
    │   ├── backup.js             # Exportação/importação JSON, Markdown e Importador Coram Deo
    │   └── ai-adapter.js         # Interface futura do Tutor Socrático (sem exposição de chaves)
    └── modules/
        ├── dashboard.js          # Dashboard pessoal
        ├── planner.js            # Planejamento anual flexível 2027 e sessões
        ├── library-bible.js      # Biblioteca dos 66 livros + Estudo completo (20 seções + perícopes)
        ├── notebook.js           # Caderno exegético com separação epistemológica
        ├── flashcards.js         # Flashcards e fila de revisão espaçada SM-2
        ├── active-learning.js    # Questões discursivas, memorização, dúvidas e diário espiritual
        ├── theology-library.js   # Acervo Coram Deo, Inteligência Bibliográfica, Lacunas e Fontes
        ├── encyclopedia.js       # Enciclopédia da Vida Espiritual e Orações Históricas
        ├── knowledge-graph.js    # Grafo de Conhecimento interativo (SVG + vínculos)
        └── settings-backup.js    # Backup, restauração, importador Coram Deo e módulos futuros
```

---

## 2. Modelo de Dados Extensível (`IndexedDB: ScriptoriumDB v1`)

Todas as tabelas (`objectStores`) usam `id` (string UUID/slug) como `keyPath`, timestamps ISO (`createdAt`, `updatedAt`) e campo `schemaVersion` para garantir evolução sem perda de dados.

| Object Store | Finalidade | Campos Principais |
|---|---|---|
| `bookStudies` | Estudo aprofundado dos 66 livros (chave = `bookId`) | `status`, `sections` (objeto com as 20 seções obrigatórias), `pericopes[]`, `originalWords[]`, `crossRefs[]`, `bibliography[]`, `retrievalQuestions[]`, `studentSynthesis` |
| `plans` | Planejamento anual flexível 2027 | `title`, `targetType` (`book`/`theme`/`work`), `targetId`, `startDate`, `endDate`, `paceNote`, `status`, `sessions[]` |
| `notes` | Caderno exegético | `title`, `reference`, `bookId`, `epistemicLayer`, `tags[]`, `content`, `sourceCitation` |
| `flashcards` | Flashcards e estado SM-2 | `front`, `back`, `sourceRef`, `deck`, `bookId`, `repetitions`, `interval`, `easeFactor`, `nextReview`, `lastReview` |
| `discursiveQuestions` | Questões discursivas e respostas elaboradas | `prompt`, `bookId`, `reference`, `answer`, `selfEvaluation`, `status` |
| `memorizations` | Memorização de passagens bíblicas | `reference`, `translation`, `license`, `text`, `masteryLevel`, `lastRecited` |
| `doubts` | Registro de dúvidas interpretativas | `question`, `reference`, `bookId`, `hypotheses`, `perspectives`, `status` (`aberta`/`em_pesquisa`/`resolvida`), `resolution` |
| `spiritualJournal` | Diário de aplicação espiritual | `date`, `reference`, `themeId`, `reflection`, `prayer`, `concreteAction` |
| `theologicalWorks` | Acervo Coram Deo e Inteligência Bibliográfica | `title`, `author`, `era`, `traditionModuleId`, `genre`, `themes[]`, `language`, `edition`, `location`, `sourceUrl`, `licenseType`, `provenance`, `originalText`, `translationText`, `commentary`, `aiAnalysis`, `isPrimarySource` |
| `bibliographicGaps` | Inventário de lacunas e critérios de aquisição | `topic`, `traditionModuleId`, `gapDescription`, `freeAlternativesChecked`, `recommendedPaidWork`, `justification`, `priority`, `status` |
| `prayers` | Biblioteca de orações históricas | `title`, `author`, `era`, `tradition`, `sourceEdition`, `license`, `originalText`, `translationText`, `themes[]`, `personalNote` |
| `graphNodes` | Nós personalizados do Grafo de Conhecimento | `type` (`passage`/`author`/`work`/`concept`/`movement`/`note`), `label`, `refId`, `summary` |
| `graphEdges` | Arestas relacionais do Grafo de Conhecimento | `sourceId`, `targetId`, `relation` (ex.: `cita`, `influencia`, `comenta`, `desenvolve`, `contrasta`) |
| `meta` | Preferências do usuário e metadados do sistema | `theme`, `fontSize`, `activeBookId`, `lastBackupAt` |

---

## 3. Decisões Arquiteturais (ADRs)

- **ADR-01 — Vanilla ES Modules sem bundler**: Garante longevidade de décadas (o projeto pode ser aberto por qualquer servidor HTTP estático sem quebrar por dependências npm obsoletas) e auditoria simples do código.
- **ADR-02 — Conteúdo separado em `data/*.json` e zero conteúdo teológico fictício**: A interface carrega apenas taxonomias factuais verificáveis (66 livros, 12 módulos históricos, 10 temas espirituais, bibliotecas digitais legítimas). Todo conteúdo interpretativo, exegético e bibliográfico nasce do estudo real de Erick ou de fontes primárias devidamente licenciadas e importadas.
- **ADR-03 — Separação epistemológica no nível de esquema**: Tanto no Caderno Exegético quanto nas Obras Teológicas, o modelo de dados obriga a distinção entre texto primário/bíblico, tradução, interpretação/comentário, tradição confessional, opinião acadêmica, aplicação pessoal e eventual análise de IA.
- **ADR-04 — Preparação segura para IA**: `js/core/ai-adapter.js` define o contrato `SocraticTutorAdapter` com modo `offline-disabled` por padrão; nenhuma chave de API é armazenada ou exposta no front-end.

---

## 4. Limitações Conhecidas da Versão Atual (v1.0 MVP)

1. **Acervo Coram Deo no Google Drive**: Durante a inspeção inicial, a API do Google Drive retornou limite temporário de cota (`RATE_LIMIT_EXCEEDED`). O **Importador Coram Deo** já está pronto na interface (em *Backup & Importação* e na *Biblioteca Teológica*) para importar arquivos `.md`, `.txt` ou `.json` locais imediatamente.
2. **Textos bíblicos integrais**: Não foram embutidas traduções com direitos autorais restritos. O usuário pode colar ou importar perícopes/textos de domínio público registrando tradução e licença.
3. **Fontes tipográficas offline**: A interface utiliza Google Fonts (`Cormorant Garamond`, `Source Serif 4`, `Inter`) com fallback imediato para fontes serifadas e sans-serif do sistema (`Georgia`, `Cambria`, `system-ui`), garantindo excelente legibilidade mesmo 100% offline.
4. **Módulos da Fase 2**: Atlas Bíblico cartográfico completo, Linha do Tempo interativa sincronizada e Léxico Strong/OSHB completo estão estruturados no roadmap e preparados no modelo de dados para expansão incremental.
