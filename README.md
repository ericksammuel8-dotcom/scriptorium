# Scriptorium — Formação Bíblica 2027 & Biblioteca Teológica Histórica

Plataforma web pessoal (**PWA, offline-first**) de estudo aprofundado das Escrituras, teologia histórica e espiritualidade cristã clássica, incorporando a arquitetura e o acervo do projeto **Coram Deo**.

## Principais Recursos
- **Biblioteca dos 66 Livros** com estrutura obrigatória de **20 seções** + estudo por capítulo e perícope.
- **Planejamento Anual Flexível 2027** (estude um livro por semanas ou meses, sem pressa artificial).
- **Caderno Exegético** com separação epistemológica rigorosa (*Texto Bíblico*, *Interpretação*, *Tradição Confessional*, *Opinião Acadêmica*, *Aplicação Pessoal* e camada isolada *IA*).
- **Revisão Espaçada (SM-2) & Flashcards**, **Dúvidas Interpretativas**, **Questões Discursivas**, **Memorização Bíblica** e **Diário Espiritual**.
- **Biblioteca Teológica e Espiritual Histórica (12 Módulos)** com **Inteligência Bibliográfica**, fontes primárias bilíngues em Domínio Público (texto original em inglês + tradução fiel para o português), **Enciclopédia Temática da Vida Espiritual**, **Orações Históricas** e **Grafo de Conhecimento Interativo**.
- **Persistência local em IndexedDB**, exportação/restauração integral em **JSON** e **Markdown** e **Importador Coram Deo** (`.md` / `.txt`).

## Como executar localmente
```bash
python3 -m http.server 8765
```
Depois abra `http://localhost:8765` no navegador.

## Documentação
- [PROJECT.md](./PROJECT.md) — Missão, inventário e requisitos.
- [ROADMAP.md](./ROADMAP.md) — Fases incrementais.
- [docs/ARQUITETURA.md](./docs/ARQUITETURA.md) — Modelo de dados, ADRs e limitações.
