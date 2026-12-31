// Módulo 1 — Dashboard Pessoal (Editorial, sóbrio, sem gamificação infantil)
import { dbGetAll, getMeta } from '../core/db.js';
import { isDue } from '../core/sm2.js';
import { esc, formatDateBR, STUDY_STATUS } from '../core/utils.js';

export async function renderDashboard(container, ctx) {
  const [studies, plans, notes, cards, works, doubts, lastBackup] = await Promise.all([
    dbGetAll('bookStudies'),
    dbGetAll('plans'),
    dbGetAll('notes'),
    dbGetAll('flashcards'),
    dbGetAll('theologicalWorks'),
    dbGetAll('doubts'),
    getMeta('lastBackupAt', null)
  ]);

  const activeStudies = studies.filter((s) => s.status === 'em_estudo' || s.status === 'revisao');
  const startedStudies = studies.filter((s) => {
    const hasSections = Object.values(s.sections || {}).some((v) => v && v.trim());
    const hasPericopes = (s.pericopes || []).length > 0;
    return s.status !== 'nao_iniciado' || hasSections || hasPericopes;
  });
  const dueCards = cards.filter((c) => isDue(c));
  const openDoubts = doubts.filter((d) => d.status !== 'resolvida');
  const activePlans = plans.filter((p) => p.status !== 'concluido');

  const recentNotes = [...notes]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 4);

  container.innerHTML = `
    <section class="page-header">
      <div>
        <div class="page-eyebrow">Formação Bíblica, Teológica e Espiritual · 2027</div>
        <h1>Scriptorium de Erick Bacelar</h1>
        <p class="page-lead">
          Ambiente pessoal de investigação exegética, teologia histórica e retenção de longo prazo.
          Estude um livro com profundidade por semanas ou meses — sem pressa artificial.
        </p>
      </div>
      <div class="row">
        <a href="#/reader/rom/1" class="btn btn-primary">Ler Romanos 1</a>
        <a href="#/bible" class="btn">66 Livros</a>
        <a href="#/flashcards" class="btn">Revisões (${dueCards.length})</a>
      </div>
    </section>

    <section class="card" style="margin-bottom: 1.5rem; border-left: 3px solid var(--accent-primary);">
      <div class="card-header" style="margin-bottom: 0.4rem;">
        <div>
          <span class="badge accent" style="margin-bottom:0.35rem;">Roteiro de Janeiro 2027 · Livro de Abertura</span>
          <h2 style="margin:0.15rem 0 0;">Epístola aos Romanos (Capítulos 1 a 8)</h2>
        </div>
        <a href="#/planner" class="btn btn-ghost btn-sm">Ver cronograma completo →</a>
      </div>
      <p style="font-size:0.92rem; color:var(--text-secondary); margin:0.35rem 0 0.85rem;">
        Escolhido como porta de entrada da formação 2027 por estruturar todo o Evangelho (justificação, propiciação, união com Cristo e vida no Espírito). Já está equipado no Scriptorium com os 16 capítulos offline (BLIVRE), 3 comentários bilíngues de João Calvino (Rm 1, 3 e 8), léxico grego (<em>dikaiosynē</em>, <em>charis</em>, <em>hilastērion</em>) e mapa de Roma.
      </p>
      <div class="row" style="flex-wrap:wrap; gap:0.5rem;">
        <a href="#/reader/rom/1" class="btn btn-primary btn-sm">1. Ler Romanos 1 (Bíblia + Calvino)</a>
        <a href="#/book/rom" class="btn btn-sm">2. Estudo de Romanos (20 Seções)</a>
        <a href="#/lexicon" class="btn btn-sm">3. Consultar Léxico Grego</a>
        <a href="#/atlas" class="btn btn-sm">4. Ver Roma no Atlas</a>
      </div>
    </section>

    <div class="grid-4" style="margin-bottom: 1.5rem;">
      <div class="stat-card">
        <div class="stat-label">Livros em Estudo</div>
        <div class="stat-value">${activeStudies.length}</div>
        <div class="stat-note">${startedStudies.length} de 66 iniciados</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Revisões Hoje (SM-2)</div>
        <div class="stat-value">${dueCards.length}</div>
        <div class="stat-note">${cards.length} flashcards no total</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Caderno Exegético</div>
        <div class="stat-value">${notes.length}</div>
        <div class="stat-note">${openDoubts.length} dúvidas interpretativas abertas</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Acervo Teológico</div>
        <div class="stat-value">${works.length}</div>
        <div class="stat-note">Último backup: ${lastBackup ? formatDateBR(lastBackup) : 'ainda não feito'}</div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom: 1.5rem;">
      <section class="card">
        <div class="card-header">
          <h2>Livros em Foco</h2>
          <a href="#/bible" class="btn btn-ghost btn-sm">Ver todos →</a>
        </div>
        ${activeStudies.length ? `
          <div class="stack">
            ${activeStudies.slice(0, 5).map((st) => {
              const book = ctx.books.find((b) => b.id === st.id);
              const filled = Object.values(st.sections || {}).filter((v) => v && v.trim()).length;
              const pct = Math.round((filled / 20) * 100);
              return `
                <a href="#/book/${esc(st.id)}" class="card-subtle" style="display:block; text-decoration:none;">
                  <div class="row-between">
                    <strong style="color:var(--ink); font-family:var(--font-display); font-size:1.15rem;">
                      ${esc(book ? book.name : st.id)}
                    </strong>
                    <span class="badge badge-neutral">${esc(STUDY_STATUS[st.status] || st.status)}</span>
                  </div>
                  <div class="field-hint" style="margin-top:0.25rem;">
                    ${filled}/20 seções obrigatórias · ${(st.pericopes || []).length} perícopes registradas
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
                </a>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <h3>Nenhum livro em foco ainda</h3>
            <p>Escolha um livro na Biblioteca dos 66 Livros para iniciar seu estudo aprofundado nas 20 seções.</p>
            <a href="#/bible" class="btn btn-primary btn-sm">Escolher primeiro livro</a>
          </div>
        `}
      </section>

      <section class="card">
        <div class="card-header">
          <h2>Planejamento 2027 Ativo</h2>
          <a href="#/planner" class="btn btn-ghost btn-sm">Gerenciar →</a>
        </div>
        ${activePlans.length ? `
          <div class="stack">
            ${activePlans.slice(0, 4).map((p) => `
              <div class="card-subtle">
                <div class="row-between">
                  <strong style="color:var(--ink);">${esc(p.title)}</strong>
                  <span class="badge badge-confessional">${esc(p.paceNote || 'Ritmo flexível')}</span>
                </div>
                <div class="field-hint" style="margin-top:0.25rem;">
                  ${p.startDate ? formatDateBR(p.startDate) : 'Sem início fixo'} → ${p.endDate ? formatDateBR(p.endDate) : 'Sem prazo rígido'} · ${(p.sessions || []).length} sessões registradas
                </div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <h3>Seu plano de 2027 está em aberto</h3>
            <p>Defina um livro, tema teológico ou obra clássica para estudar com ritmo sustentável.</p>
            <a href="#/planner" class="btn btn-sm">Criar plano flexível</a>
          </div>
        `}
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <h2>Anotações Exegéticas Recentes</h2>
          <a href="#/notebook" class="btn btn-ghost btn-sm">Abrir caderno →</a>
        </div>
        ${recentNotes.length ? `
          <div class="stack">
            ${recentNotes.map((n) => `
              <div class="card-subtle">
                <div class="row-between">
                  <strong style="color:var(--ink);">${esc(n.title)}</strong>
                  <span class="field-hint">${esc(n.reference || formatDateBR(n.updatedAt))}</span>
                </div>
                <p style="margin:0.3rem 0 0; font-size:0.86rem;">
                  ${esc((n.content || '').slice(0, 140))}${(n.content || '').length > 140 ? '…' : ''}
                </p>
              </div>
            `).join('')}
          </div>
        ` : `
          <p class="field-hint">Nenhuma anotação registrada ainda. Toda nota distingue texto bíblico, interpretação, tradição confessional, opinião acadêmica e aplicação.</p>
        `}
      </section>

      <section class="card">
        <div class="card-header">
          <h2>Princípios Editoriais do Scriptorium</h2>
          <a href="#/theology" class="btn btn-ghost btn-sm">Acervo Coram Deo →</a>
        </div>
        <div class="editorial-quote" style="margin-bottom:0.9rem;">
          “Sola Scriptura como norma normans; integridade histórica nas fontes primárias; honestidade intelectual diante das divergências.”
        </div>
        <ul style="margin:0; padding-left:1.2rem; color:var(--ink-secondary); font-size:0.88rem;">
          <li>Zero conteúdo teológico fictício — seu acervo cresce a partir de fontes reais e estudo pessoal.</li>
          <li>Persistência local em <strong>IndexedDB</strong> com exportação integral em JSON e Markdown.</li>
          <li>Importador pronto para integrar arquivos do projeto <strong>Coram Deo</strong> preservando licença e procedência.</li>
        </ul>
      </section>
    </div>
  `;
}
