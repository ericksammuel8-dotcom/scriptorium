# ROADMAP — PROJETO SCRIPTORIUM

O desenvolvimento segue estratégia incremental, preservando integralmente os dados armazenados pelo usuário em `IndexedDB` a cada versão de esquema.

---

## Fase 1 — MVP Funcional & Núcleo Arquitetural (Entregue nesta versão)
- [x] Inspeção do workspace e criação de `PROJECT.md`, `ROADMAP.md` e `docs/ARQUITETURA.md`.
- [x] Design system editorial (modos Claro, Escuro e Leitura Sépia, tipografia serifada + leitura de alta legibilidade, layout responsivo).
- [x] Arquitetura PWA (`manifest.webmanifest`, `sw.js`, ícones SVG) e persistência offline via `IndexedDB` (`ScriptoriumDB v1`).
- [x] **Módulo 1 — Dashboard Pessoal**: livro em foco, revisões vencidas hoje, plano 2027 ativo, atividade recente e acesso rápido.
- [x] **Módulo 2 — Planejamento Anual Flexível 2027**: metas sem pressa (semanas/meses por livro), cronograma flexível e registro de sessões de estudo.
- [x] **Módulo 3 & 4 — Biblioteca dos 66 Livros & Estudo Profundo**: catálogo completo dos 66 livros canônicos com as **20 seções obrigatórias**, estudo de capítulos/perícopes, léxico local do livro, referências cruzadas e síntese do estudante.
- [x] **Módulo 5 — Caderno Exegético**: notas estruturadas com separação epistemológica rigorosa, filtros por livro/categoria/tag e exportação em Markdown.
- [x] **Módulo 13 & 14 — Revisão Espaçada (SM-2) & Flashcards**: algoritmo SM-2 real com fila diária, estatísticas de retenção e criação vinculada a livros/conceitos.
- [x] **Módulos 15, 16, 17 & 18 — Aprendizagem Ativa e Vida Espiritual**: Questões Discursivas, Memorização de Passagens, Registro de Dúvidas Interpretativas e Diário de Aplicação Espiritual.
- [x] **Expansão Coram Deo — Biblioteca Teológica Histórica**: os 12 módulos históricos, Inteligência Bibliográfica (catálogo, procedência, licenças, separação texto original/tradução/comentário/IA, inventário de lacunas, bibliotecas digitais legítimas) e Importador Coram Deo (Markdown/JSON).
- [x] **Enciclopédia Temática da Vida Espiritual & Biblioteca de Orações Históricas**: navegação pelos 10 temas espirituais fundamentais e registro de orações históricas com fonte e época.
- [x] **Grafo de Conhecimento Interativo**: mapa visual interativo conectando Passagens ↔ Autores ↔ Obras ↔ Conceitos ↔ Movimentos ↔ Anotações.
- [x] **Sistema de Backup, Restauração, Importação e Exportação** em JSON e Markdown.
- [x] **Adaptador Modular de IA (`ai-adapter.js`)**: contrato preparado para Tutor Socrático futuro sem exposição de chaves.

---

## Fase 2 — Aprofundamento Exegético, Histórico e Cartográfico (Entregue na v2.0)
- [x] **Módulo 6 — Atlas Bíblico Interativo**: mapas históricos em SVG offline (Antigo Oriente Próximo, Palestina do 1º século, viagens missionárias de Paulo) vinculados a livros e capítulos.
- [x] **Módulo 7 — Linha do Tempo Histórica e Intelectual**: cronologia sincronizada entre História Bíblica, História da Igreja, Concílios, Pais da Igreja, Reforma, Confissões e Século XXI.
- [x] **Módulo 9 — Dicionário e Léxico Integrado**: léxico verificado Hebraico/Grego com numeração Strong, transliteração, campo semântico e cadastro de verbetes pessoais em IndexedDB.
- [x] **Leitura Bíblica Offline Licenciada**: 66 livros da **Bíblia Livre (BLIVRE — Domínio Público)** integrados offline lado a lado com Comentários Clássicos e Caderno Exegético.
- [x] **Módulo 20 — Relatórios Analíticos de Aprendizado**: visão longitudinal de retenção SM-2, horas registradas, cobertura dos 66 livros por gênero e exportação em Markdown.

---

## Fase 3 — Tutor Socrático e Sincronização Opcional (Futuro)
- [ ] **Módulo 19 — Tutor Socrático**: backend proxy opcional (sem chaves no cliente) para formular perguntas socráticas, checar coerência argumentativa e sugerir contrapontos históricos, sempre rotulados na camada `analise_ia`.
- [ ] **Sincronização Criptografada / Git-friendly**: exportação incremental em pasta Markdown compatível com Obsidian/Git para backup multi-dispositivo sem dependência de assinatura.
