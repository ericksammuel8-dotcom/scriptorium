# PROJETO SCRIPTORIUM — FORMAÇÃO BÍBLICA 2027 & BIBLIOTECA TEOLÓGICA HISTÓRICA

## 1. Missão

O **Scriptorium** é uma plataforma web pessoal (PWA, offline-first) de estudo aprofundado das Escrituras, teologia histórica, espiritualidade cristã clássica e formação intelectual, concebida inicialmente para a formação de **Erick Bacelar** durante 2027 e além.

Não se trata de um simples leitor bíblico, devocional superficial ou aplicativo de checklist. O Scriptorium é um ambiente editorial estruturado de **aprendizagem ativa, investigação exegética, catalogação bibliográfica, organização de conhecimento e retenção de longo prazo**, incorporando a arquitetura e o acervo do projeto **Coram Deo**.

---

## 2. Inventário do Workspace (Inspeção Inicial)

Realizada em `2026-12-31`:

| Origem inspecionada | Resultado encontrado | Ação adotada |
|---|---|---|
| `/home/antigravity` | Diretório pessoal limpo, sem projeto Scriptorium ou Coram Deo prévio | Criado projeto dedicado em `/home/antigravity/scriptorium` |
| `/home/antigravity/ericksammuel8-dotcom/escritorio` | Repositório jurídico do escritório de advocacia (scripts Python/PowerShell de atendimento, intimações, honorários) | Mantido intacto e isolado; nada misturado ao Scriptorium |
| GitHub (`ericksammuel8-dotcom`) | Repositório privado `ericksammuel8-dotcom/scriptorium` criado para versionar o projeto | Código e acervos em domínio público versionados em `main` |
| Google Drive (`ericksammuel8@gmail.com`) | Busca concluída (`Coram` e `Scriptorium`): 0 arquivos encontrados no Drive | **Importador Coram Deo** nativo (`.md`/`.txt`/`.json`) mantido pronto na interface para ingestão local futura |

---

## 3. Diretrizes Teológicas, Epistemológicas e Editoriais

1. **Orientação editorial principal**: Tradição cristã reformada, com a Escritura como norma normans (*Sola Scriptura*), preservando a integridade histórica e as diferenças doutrinárias das demais tradições estudadas (Patrística, Monástica, Pietismo etc.).
2. **Separação epistemológica obrigatória**: Todo registro distingue explicitamente:
   - `texto_biblico` — Texto bíblico (com tradução, edição e licença registradas).
   - `interpretacao` — Análise e síntese interpretativa do estudante.
   - `tradicao_confessional` — Formulação de confissões, catecismos e tradição histórica.
   - `opiniao_academica` — Posições exegéticas, críticas ou acadêmicas com fonte citada.
   - `aplicacao_pessoal` — Meditação, exame de consciência e aplicação espiritual.
   - `analise_ia` — Camada reservada e estritamente isolada para futuras integrações assistidas.
3. **Honestidade intelectual e rigor documental**:
   - Nunca inventar citações, fontes, palavras em hebraico/aramaico/grego, referências bibliográficas, datas ou posicionamentos de teólogos.
   - Não preencher a biblioteca com conteúdo teológico fictício para simular volume.
   - Preservar textos primários integrais (quando em domínio público ou licença aberta compatível), nunca substituindo fontes primárias por resumos automáticos.
   - Registrar localização, fonte, edição, idioma, licença e procedência de cada obra ou documento.

---

## 4. Requisitos Funcionais e Arquiteturais

### 4.1 Arquitetura Técnica
- HTML5 semântico, CSS3 modular (design system editorial com modo Claro, Escuro e Leitura Sépia) e JavaScript ES Modules puro (zero frameworks pesados, zero dependências externas obrigatórias).
- Interface responsiva para desktop, tablet e celular.
- Arquitetura **PWA** (`manifest.webmanifest` + Service Worker com cache offline).
- **IndexedDB** (`ScriptoriumDB`) para persistência local robusta de todo o conhecimento e progresso, com migrações versionadas que preservam os dados do usuário.
- Importação e exportação completa em **JSON** (backup/restauração integral) e **Markdown** (cadernos, estudos de livros e fichas bibliográficas).
- Conteúdo e taxonomias separados da interface em `data/*.json`.
- Camada de abstração (`js/core/ai-adapter.js`) preparada para integração futura com IA / Tutor Socrático, sem expor chaves de API.

### 4.2 Estrutura Obrigatória do Estudo de Cada Livro Bíblico (20 Seções)
1. Autoria e debates pertinentes
2. Datação
3. Destinatários
4. Propósito
5. Contexto histórico, geográfico e cultural
6. Gênero literário
7. Estrutura narrativa ou argumentativa
8. Temas centrais
9. Estudo de capítulos e perícopes
10. Palavras relevantes nas línguas originais
11. Referências cruzadas
12. Teologia do livro
13. Relação com a história da redenção
14. Relação com o cânon bíblico
15. Dificuldades interpretativas
16. Principais perspectivas teológicas
17. Comentários e fontes bibliográficas
18. Aplicações
19. Questões de recuperação ativa
20. Síntese final elaborada pelo estudante

### 4.3 Expansão: Biblioteca Teológica e Espiritual Histórica (Coram Deo)
- **12 módulos temáticos/históricos**: Patrística e Pais Apostólicos; Pais e Mães do Deserto; Espiritualidade Monástica Antiga e Medieval; Reforma Protestante; Puritanismo; Pietismo Alemão; História da Igreja; Teologia Reformada Clássica e Contemporânea; Filosofia e Literatura Cristã; Enciclopédia Temática da Vida Espiritual; Biblioteca de Orações Históricas; Formação Teológica Progressiva.
- **Sistema de Inteligência Bibliográfica**: catalogação completa, controle de licenças/domínio público, diretório de bibliotecas digitais legítimas, inventário de lacunas bibliográficas, critérios rigorosos para recomendação de aquisição paga e importador Coram Deo.
- **Enciclopédia da Vida Espiritual**: navegação por autores, movimentos e temas centrais (oração, acédia, orgulho, contentamento, humildade, pecado, tentação, sofrimento, santificação, afeições).
- **Grafo de Conhecimento**: conexões bidirecionais entre Passagens bíblicas ↔ Autores ↔ Obras ↔ Conceitos ↔ Movimentos históricos ↔ Anotações pessoais.
