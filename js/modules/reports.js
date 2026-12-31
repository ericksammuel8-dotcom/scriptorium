// Módulo 20 — Relatórios Analíticos de Aprendizado
import { dbGetAll } from '../core/db.js';
import { isDue } from '../core/sm2.js';
import { escapeHtml, downloadTextFile } from '../core/utils.js';

export async function renderReports(container, ctx) {
  const [
    bookStudies,
    plans,
    notes,
    flashcards,
    discursive,
    memorizations,
    doubts,
    journal,
    works,
    gaps
  ] = await Promise.all([
    dbGetAll('bookStudies'),
    dbGetAll('plans'),
    dbGetAll('notes'),
    dbGetAll('flashcards'),
    dbGetAll('discursiveQuestions'),
    dbGetAll('memorizations'),
    dbGetAll('doubts'),
    dbGetAll('spiritualJournal'),
    dbGetAll('theologicalWorks'),
    dbGetAll('bibliographicGaps')
  ]);

  const studyMap = new Map(bookStudies.map((s) => [s.id, s]));

  // Cobertura dos 66 livros por status e por seção preenchida
  let startedCount = 0;
  let completedCount = 0;
  let totalFilledSections = 0;
  const genreStats = {};

  for (const book of ctx.books) {
    const st = studyMap.get(book.id);
    const filled = st?.sections
      ? Object.values(st.sections).filter((v) => typeof v === 'string' && v.trim().length > 0).length
      : 0;
    const isStarted = (st && st.status && st.status !== 'nao_iniciado') || filled > 0;
    if (isStarted) startedCount++;
    if (st?.status === 'concluido') completedCount++;
    totalFilledSections += filled;

    const secName = book.section || book.testament || 'Outros';
    if (!genreStats[secName]) genreStats[secName] = { total: 0, started: 0 };
    genreStats[secName].total++;
    if (isStarted) genreStats[secName].started++;
  }

  // Estatísticas SM-2
  const dueCards = flashcards.filter((c) => isDue(c)).length;
  const matureCards = flashcards.filter((c) => (c.interval || 0) >= 21).length;
  const learningCards = flashcards.filter((c) => (c.repetitions || 0) > 0 && (c.interval || 0) < 21).length;
  const newCards = flashcards.filter((c) => !c.repetitions).length;
  const avgEase = flashcards.length
    ? (flashcards.reduce((sum, c) => sum + (c.easeFactor || 2.5), 0) / flashcards.length).toFixed(2)
    : '2.50';

  // Horas de estudo registradas nos planos
  let totalMinutes = 0;
  let totalSessions = 0;
  for (const p of plans) {
    for (const s of p.sessions || []) {
      totalSessions++;
      totalMinutes += Number(s.minutes || 0);
    }
  }
  const totalHours = (totalMinutes / 60).toFixed(1);

  // Dúvidas abertas vs resolvidas
  const openDoubts = doubts.filter((d) => d.status !== 'resolvida').length;
  const resolvedDoubts = doubts.filter((d) => d.status === 'resolvida').length;

  // Notas por camada epistemológica
  const layerCounts = {};
  for (const n of notes) {
    const k = n.epistemicLayer || 'interpretacao';
    layerCounts[k] = (layerCounts[k] || 0) + 1;
  }

  function buildMarkdownReport() {
    const lines = [
      `# Relatório Analítico de Aprendizado — Scriptorium`,
      `Gerado em: ${new Date().toLocaleString('pt-BR')}`,
      ``,
      `## 1. Estudo das Escrituras (66 Livros)`,
      `- Livros iniciados ou em aprofundamento: **${startedCount} / 66**`,
      `- Livros concluídos: **${completedCount} / 66**`,
      `- Seções estruturais preenchidas (20 seções por livro): **${totalFilledSections}**`,
      `- Sessões de estudo registradas: **${totalSessions}** (${totalHours} h acumuladas)`,
      ``,
      `## 2. Retenção Espaçada (SM-2)`,
      `- Total de flashcards: **${flashcards.length}**`,
      `- Vencidos hoje: **${dueCards}**`,
      `- Consolidados (intervalo ≥ 21 dias): **${matureCards}**`,
      `- Em aprendizagem: **${learningCards}** · Novos: **${newCards}**`,
      `- Fator médio de facilidade (EF): **${avgEase}**`,
      ``,
      `## 3. Produção Intelectual e Vida Espiritual`,
      `- Notas no Caderno Exegético: **${notes.length}**`,
      `- Dúvidas interpretativas: **${openDoubts} abertas** / **${resolvedDoubts} resolvidas**`,
      `- Questões discursivas: **${discursive.length}**`,
      `- Passagens em memorização: **${memorizations.length}**`,
      `- Entradas no Diário Espiritual: **${journal.length}**`,
      `- Obras catalogadas na Biblioteca Teológica: **${works.length}**`,
      `- Lacunas bibliográficas monitoradas: **${gaps.length}**`
    ];
    return lines.join('\n');
  }

  container.innerHTML = `
    <header class="page-header">
      <div>
        <span class="eyebrow">Módulo 20 · Métricas Reais de Formação</span>
        <h1 class="page-title">Relatórios Analíticos de Aprendizado</h1>
        <p class="page-subtitle">Visão longitudinal calculada diretamente a partir do seu banco local (IndexedDB) — sem metas artificiais, focada em profundidade e retenção.</p>
      </div>
      <div class="header-actions">
        <button id="btn-export-report-md" type="button" class="btn btn-primary">Exportar Relatório (.md)</button>
      </div>
    </header>

    <div class="grid-4">
      <div class="kpi-card">
        <div class="kpi-label">Livros em Estudo</div>
        <div class="kpi-value">${startedCount}<span style="font-size:1rem; color:var(--text-muted);">/66</span></div>
        <div class="kpi-sub">${completedCount} concluído(s) · ${totalFilledSections} seções preenchidas</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tempo Registrado</div>
        <div class="kpi-value">${totalHours}h</div>
        <div class="kpi-sub">${totalSessions} sessão(ões) no Planejamento 2027</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Retenção SM-2</div>
        <div class="kpi-value">${matureCards}<span style="font-size:1rem; color:var(--text-muted);">/${flashcards.length}</span></div>
        <div class="kpi-sub">${dueCards} para revisar hoje · EF médio ${avgEase}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Caderno &amp; Dúvidas</div>
        <div class="kpi-value">${notes.length}</div>
        <div class="kpi-sub">${openDoubts} dúvida(s) aberta(s) · ${resolvedDoubts} resolvida(s)</div>
      </div>
    </div>

    <div class="grid-2" style="margin-top:1.25rem;">
      <section class="card">
        <h2 class="card-title">Cobertura por Gênero Bíblico</h2>
        <p class="page-subtitle" style="font-size:0.88rem; margin:0.2rem 0 1rem;">Acompanhamento de livros iniciados em cada bloco canônico.</p>
        <div class="stack" style="gap:0.75rem;">
          ${Object.entries(genreStats).map(([genre, st]) => {
            const pct = Math.round((st.started / st.total) * 100);
            return `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.88rem; margin-bottom:0.25rem;">
                  <span>${escapeHtml(genre)}</span>
                  <span style="color:var(--text-muted);">${st.started}/${st.total} (${pct}%)</span>
                </div>
                <div style="height:8px; background:var(--bg-subtle); border-radius:99px; overflow:hidden;">
                  <div style="height:100%; width:${pct}%; background:var(--accent-primary); border-radius:99px;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section class="card">
        <h2 class="card-title">Produção Intelectual e Acervo Pessoal</h2>
        <p class="page-subtitle" style="font-size:0.88rem; margin:0.2rem 0 1rem;">Resumo consolidado das suas camadas de estudo ativo e espiritualidade.</p>
        <div class="stack" style="gap:0.55rem;">
          <div style="display:flex; justify-content:space-between; padding:0.5rem 0; border-bottom:1px solid var(--border-subtle);">
            <span>Flashcards consolidados (≥ 21 dias)</span>
            <strong>${matureCards}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; padding:0.5rem 0; border-bottom:1px solid var(--border-subtle);">
            <span>Flashcards em aprendizagem / novos</span>
            <strong>${learningCards} / ${newCards}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; padding:0.5rem 0; border-bottom:1px solid var(--border-subtle);">
            <span>Questões discursivas respondidas</span>
            <strong>${discursive.length}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; padding:0.5rem 0; border-bottom:1px solid var(--border-subtle);">
            <span>Passagens em memorização</span>
            <strong>${memorizations.length}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; padding:0.5rem 0; border-bottom:1px solid var(--border-subtle);">
            <span>Diário de aplicação espiritual</span>
            <strong>${journal.length}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; padding:0.5rem 0; border-bottom:1px solid var(--border-subtle);">
            <span>Obras na Biblioteca Teológica</span>
            <strong>${works.length}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; padding:0.5rem 0;">
            <span>Lacunas bibliográficas para aquisição</span>
            <strong>${gaps.length}</strong>
          </div>
        </div>
      </section>
    </div>
  `;

  container.querySelector('#btn-export-report-md').addEventListener('click', () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(`scriptorium-relatorio-${stamp}.md`, buildMarkdownReport(), 'text/markdown;charset=utf-8');
  });
}
