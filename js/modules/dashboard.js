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
    <section class="hero-banner">
      <div class="hero-eyebrow">Formação Bíblica 2027 · Livro de Janeiro</div>
      <h2>Epístola aos Romanos — Capítulos 1 a 8</h2>
      <p>
        A porta de entrada da sua formação 2027: justificação somente pela fé, propiciação, união com Cristo e vida no Espírito —
        com os 16 capítulos offline (BLIVRE), 3 comentários bilíngues de João Calvino lado a lado e léxico grego integrado.
      </p>
      <div class="hero-weeks">
        <a href="#/reader/rom/1" class="hero-week-card">
          <div class="hero-week-num">Semana 1</div>
          <div class="hero-week-ref">Romanos 1–2</div>
          <div class="hero-week-topic">Evangelho como poder de Deus e universalidade do pecado</div>
        </a>
        <a href="#/reader/rom/3" class="hero-week-card">
          <div class="hero-week-num">Semana 2</div>
          <div class="hero-week-ref">Romanos 3–4</div>
          <div class="hero-week-topic">Justiça sem a Lei, propiciação (hilastērion) e Abraão</div>
        </a>
        <a href="#/reader/rom/5" class="hero-week-card">
          <div class="hero-week-num">Semana 3</div>
          <div class="hero-week-ref">Romanos 5–6</div>
          <div class="hero-week-topic">Paz com Deus, Adão vs. Cristo e união na santificação</div>
        </a>
        <a href="#/reader/rom/8" class="hero-week-card">
          <div class="hero-week-num">Semana 4</div>
          <div class="hero-week-ref">Romanos 7–8</div>
          <div class="hero-week-topic">Nenhuma condenação em Cristo e segurança no Espírito</div>
        </a>
      </div>
      <div class="row" style="flex-wrap:wrap; gap:0.55rem;">
        <a href="#/reader/rom/1" class="btn hero-btn-gold">Abrir Romanos 1 + Calvino</a>
        <a href="#/book/rom" class="btn hero-btn-ghost">Estudo de Romanos (20 Seções)</a>
        <a href="#/planner" class="btn hero-btn-ghost">Registrar Sessão no Plano</a>
      </div>
    </section>

    <div class="grid-4" style="margin-bottom: 1.5rem;">
      <a href="#/encyclopedia" class="quick-card">
        <span class="eyebrow" style="margin:0;">Formação Espiritual</span>
        <div class="quick-card-title">Pais do Deserto &amp; Clássicos</div>
        <div class="quick-card-sub">Cassiano, Bento, Kempis, Irmão Lourenço, Owen, Baxter e 5 orações históricas.</div>
      </a>
      <a href="#/lexicon" class="quick-card">
        <span class="eyebrow" style="margin:0;">Línguas Originais</span>
        <div class="quick-card-title">Léxico Hebraico &amp; Grego</div>
        <div class="quick-card-sub">24 verbetes verificados com código Strong (ḥesed, dikaiosynē, hilastērion).</div>
      </a>
      <a href="#/atlas" class="quick-card">
        <span class="eyebrow" style="margin:0;">Geografia Bíblica</span>
        <div class="quick-card-title">Atlas Interativo Offline</div>
        <div class="quick-card-sub">Oriente Próximo, Palestina do 1º séc. e Viagens Missionárias de Paulo.</div>
      </a>
      <a href="#/theology" class="quick-card">
        <span class="eyebrow" style="margin:0;">Exegese &amp; Fontes</span>
        <div class="quick-card-title">Comentários &amp; Cursos</div>
        <div class="quick-card-sub">16 comentários bilíngues + Thirdmill PT, Ligonier, STEP Bible e Fides Reformata.</div>
      </a>
    </div>

    <section class="wisdom-card">
      <div class="row-between" style="flex-wrap:wrap; gap:0.5rem;">
        <span class="eyebrow" style="margin:0;">Sabedoria dos Pais do Deserto · João Cassiano (Conferência X.10)</span>
        <a href="#/encyclopedia" class="btn btn-sm">Ler fonte completa →</a>
      </div>
      <blockquote class="wisdom-quote">
        “Ó Deus, apressa-Te em livrar-me; ó Senhor, apressa-Te em ajudar-me (Sl 70.1). Que o pensamento deste versículo seja meditado sem cessar em teu peito — ao acordar, no trabalho e ao deitar — para manter a mente vigilante na presença de Deus.”
      </blockquote>
      <div class="field-hint">Tradição de Abba Isaac · Conferências de João Cassiano (séc. V, Domínio Público — CCEL)</div>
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
