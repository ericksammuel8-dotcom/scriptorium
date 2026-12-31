// Expansão Coram Deo — Biblioteca Teológica e Espiritual Histórica & Inteligência Bibliográfica
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, showToast } from '../core/utils.js';

export async function renderTheologyLibrary(container, ctx) {
  let tab = 'catalog'; // 'catalog' | 'modules' | 'gaps' | 'sources'
  let selectedModule = 'ALL';

  async function render() {
    const [works, gaps] = await Promise.all([
      dbGetAll('theologicalWorks'),
      dbGetAll('bibliographicGaps')
    ]);

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Expansão Coram Deo · Inteligência Bibliográfica</div>
          <h1>Biblioteca Teológica &amp; Espiritual Histórica</h1>
          <p class="page-lead">
            Catalogação rigorosa de fontes primárias e secundárias por autor, época, tradição, idioma, edição, licença e procedência —
            separando texto original, tradução autorizada, comentário e eventual análise assistida por IA.
          </p>
        </div>
        <a href="#/settings" class="btn">Importar acervo Coram Deo (.md)</a>
      </section>

      <div class="tabs">
        <button type="button" class="tab-btn ${tab === 'catalog' ? 'active' : ''}" data-tab="catalog">
          Catálogo de Obras (${works.length})
        </button>
        <button type="button" class="tab-btn ${tab === 'commentaries' ? 'active' : ''}" data-tab="commentaries">
          Comentários Bíblicos (${(ctx.biblicalCommentaries || []).length})
        </button>
        <button type="button" class="tab-btn ${tab === 'modules' ? 'active' : ''}" data-tab="modules">
          12 Módulos Históricos
        </button>
        <button type="button" class="tab-btn ${tab === 'gaps' ? 'active' : ''}" data-tab="gaps">
          Lacunas Bibliográficas (${gaps.length})
        </button>
        <button type="button" class="tab-btn ${tab === 'sources' ? 'active' : ''}" data-tab="sources">
          Bibliotecas Digitais Legítimas (${ctx.digitalLibraries.length})
        </button>
      </div>

      <div id="theo-panel"></div>
    `;

    const panel = container.querySelector('#theo-panel');

    if (tab === 'modules') {
      panel.innerHTML = `
        <div class="grid-3">
          ${ctx.theologyModules.map((m) => {
            const count = works.filter((w) => w.traditionModuleId === m.id).length;
            return `
              <article class="card">
                <div class="row-between" style="margin-bottom:0.4rem;">
                  <span class="badge badge-confessional">${esc(m.period)}</span>
                  <span class="field-hint">${count} obra(s)</span>
                </div>
                <h3>${esc(m.name)}</h3>
                <p style="font-size:0.86rem;">${esc(m.scope)}</p>
                <button type="button" class="btn btn-sm open-mod-btn" data-mod="${esc(m.id)}">Filtrar no catálogo</button>
              </article>
            `;
          }).join('')}
        </div>
      `;
      panel.querySelectorAll('.open-mod-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedModule = btn.dataset.mod;
          tab = 'catalog';
          render();
        });
      });
    } else if (tab === 'commentaries') {
      const commentaries = ctx.biblicalCommentaries || [];
      const comBooks = [...new Map(commentaries.map((c) => [c.bookId, c.bookName])).entries()];
      const comAuthors = [...new Set(commentaries.map((c) => c.author))];

      panel.innerHTML = `
        <div class="card-subtle" style="margin-bottom:1rem; font-size:0.86rem;">
          <strong>Comentários Clássicos em Domínio Público (${commentaries.length}):</strong> Cada comentário separa rigorosamente a tradução para o português do texto original em inglês (CCEL / NPNF) e vincula-se diretamente ao livro bíblico correspondente.
        </div>
        <div class="toolbar">
          <input id="com-search" type="search" placeholder="Buscar por passagem, autor ou tema (ex.: Rm 3, fé, graça, Verbo)…" />
          <select id="com-book-filter">
            <option value="ALL">Todos os livros (${comBooks.length})</option>
            ${comBooks.map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`).join('')}
          </select>
          <select id="com-author-filter">
            <option value="ALL">Todos os comentaristas (${comAuthors.length})</option>
            ${comAuthors.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('')}
          </select>
        </div>
        <div id="com-list" class="stack"></div>
      `;

      const listEl = panel.querySelector('#com-list');
      const sEl = panel.querySelector('#com-search');
      const bEl = panel.querySelector('#com-book-filter');
      const aEl = panel.querySelector('#com-author-filter');

      function paintCommentaries() {
        const q = sEl.value.trim().toLowerCase();
        const bf = bEl.value;
        const af = aEl.value;
        const filtered = commentaries.filter((c) => {
          if (bf !== 'ALL' && c.bookId !== bf) return false;
          if (af !== 'ALL' && c.author !== af) return false;
          if (q) {
            const hay = `${c.title} ${c.reference} ${c.author} ${c.bookName} ${c.translationText}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        listEl.innerHTML = filtered.length ? filtered.map((c) => `
          <article class="card">
            <div class="row-between" style="margin-bottom:0.4rem;">
              <div class="row">
                <span class="badge badge-scripture">${esc(c.reference)}</span>
                <span class="badge badge-confessional">${esc(c.tradition)}</span>
                <span class="badge badge-neutral">${esc(c.license)}</span>
              </div>
              <a href="#/book/${esc(c.bookId)}" class="btn btn-sm">Estudar ${esc(c.bookName)} →</a>
            </div>
            <h3>${esc(c.title)}</h3>
            <div class="field-hint" style="margin-bottom:0.65rem;">
              <strong>${esc(c.author)}</strong> · ${esc(c.era)} · ${esc(c.edition)} ·
              <a href="${esc(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">Fonte original ↗</a>
            </div>
            <details class="study-section-item" open>
              <summary><span>Tradução para o Português</span><span class="badge badge-interpretation">Tradução</span></summary>
              <div class="study-section-body reading-text" style="white-space:pre-wrap;">${esc(c.translationText)}</div>
            </details>
            <details class="study-section-item">
              <summary><span>Texto na Edição em Inglês (Domínio Público)</span><span class="badge badge-scripture">Fonte Primária</span></summary>
              <div class="study-section-body reading-text" style="white-space:pre-wrap;">${esc(c.originalText)}</div>
            </details>
          </article>
        `).join('') : `<div class="empty-state"><h3>Nenhum comentário corresponde ao filtro</h3></div>`;
      }

      const acadGuide = ctx.academicCommentariesGuide || [];

      [sEl, bEl, aEl].forEach((el) => el.addEventListener('input', paintCommentaries));
      paintCommentaries();

      const acadSection = document.createElement('section');
      acadSection.style.marginTop = '2rem';
      acadSection.innerHTML = `
        <div class="card-header" style="margin-bottom:1rem;">
          <div>
            <h2>Guia de Comentários Acadêmicos Contemporâneos (${acadGuide.length})</h2>
            <div class="field-hint">
              Obras protegidas por direitos autorais (ex.: Linha Acadêmica — Edições Vida Nova). Apenas ficha bibliográfica e critério técnico de aquisição, sem reprodução de texto protegido.
            </div>
          </div>
          <a href="https://www.vidanova.com.br/livros/linha-academica/comentario-biblico" target="_blank" rel="noopener noreferrer" class="btn btn-sm">Catálogo Vida Nova ↗</a>
        </div>
        <div class="grid-2">
          ${acadGuide.map((item) => `
            <article class="card" data-acad-id="${esc(item.id)}">
              <div class="row-between" style="margin-bottom:0.35rem;">
                <span class="badge badge-academic">${esc(item.level)}</span>
                <span class="badge badge-neutral">${esc(item.license)}</span>
              </div>
              <h3>${esc(item.title)}</h3>
              <div class="field-hint" style="margin-bottom:0.55rem;">
                <strong>${esc(item.author)}</strong> · ${esc(item.series)} · ${esc(item.publisher)}
              </div>
              <p style="font-size:0.86rem; margin-bottom:0.75rem;"><strong>Por que acrescenta valor:</strong> ${esc(item.whyAcquire)}</p>
              <div class="row">
                <button type="button" class="btn btn-sm btn-primary add-acad-gap-btn">+ Salvar em Lacunas / Aquisição</button>
                ${item.bookId && item.bookId !== 'ALL' ? `<a href="#/book/${esc(item.bookId)}" class="btn btn-sm">Abrir ${esc(item.bookName)} →</a>` : ''}
              </div>
            </article>
          `).join('')}
        </div>
      `;
      panel.appendChild(acadSection);

      acadSection.querySelectorAll('.add-acad-gap-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const aid = btn.closest('[data-acad-id]').dataset.acadId;
          const item = acadGuide.find((x) => x.id === aid);
          if (!item) return;
          await dbPut('bibliographicGaps', {
            id: `gap_${item.id}`,
            topic: `Comentário exegético acadêmico — ${item.bookName}`,
            freeAlternativesChecked: 'Comentários clássicos em Domínio Público (Calvino / Matthew Henry / Patrística)',
            recommendedPaidWork: `${item.author} — ${item.title} (${item.series}, ${item.publisher})`,
            justification: item.whyAcquire
          });
          showToast(`"${item.title}" salvo no Inventário de Lacunas Bibliográficas.`);
          render();
        });
      });
    } else if (tab === 'catalog') {
      const filtered = works.filter((w) => selectedModule === 'ALL' || w.traditionModuleId === selectedModule);
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="work-form" class="card">
            <div class="card-header"><h2>Catalogar Obra / Fonte Primária</h2></div>
            <div class="field">
              <label for="w-title">Título da obra</label>
              <input id="w-title" type="text" required placeholder="Ex.: Institutas da Religião Cristã / Confissões" />
            </div>
            <div class="grid-2">
              <div class="field">
                <label for="w-author">Autor</label>
                <input id="w-author" type="text" required placeholder="Ex.: João Calvino / Agostinho de Hipona" />
              </div>
              <div class="field">
                <label for="w-era">Época / Século</label>
                <input id="w-era" type="text" placeholder="Ex.: séc. XVI (1559)" />
              </div>
            </div>
            <div class="grid-2">
              <div class="field">
                <label for="w-mod">Módulo histórico</label>
                <select id="w-mod">
                  ${ctx.theologyModules.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="w-lang">Idioma original / edição</label>
                <input id="w-lang" type="text" placeholder="Ex.: Latim / Português" />
              </div>
            </div>
            <div class="grid-2">
              <div class="field">
                <label for="w-edition">Edição e tradutor</label>
                <input id="w-edition" type="text" placeholder="Ex.: Edição crítica / tradutor e ano" />
              </div>
              <div class="field">
                <label for="w-license">Licença / Direitos</label>
                <select id="w-license">
                  <option value="Domínio Público">Domínio Público (texto integral permitido)</option>
                  <option value="CC BY / CC BY-SA">Licença Aberta (CC BY / CC BY-SA)</option>
                  <option value="Obra Protegida (apenas ficha e notas)">Obra Protegida (apenas ficha bibliográfica e notas próprias)</option>
                  <option value="Acervo Pessoal Coram Deo">Acervo Pessoal Coram Deo</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label for="w-provenance">Localização, URL ou procedência</label>
              <input id="w-provenance" type="text" placeholder="Ex.: CCEL, PRDL, estante física, pasta local…" />
            </div>
            <div class="field">
              <label for="w-orig">Texto primário / original (apenas se Domínio Público ou licença aberta)</label>
              <textarea id="w-orig" rows="3" placeholder="Preserve o texto primário sem substituí-lo por resumos…"></textarea>
            </div>
            <div class="field">
              <label for="w-trans">Tradução autorizada (opcional)</label>
              <textarea id="w-trans" rows="3" placeholder="Tradução em domínio público ou licença aberta…"></textarea>
            </div>
            <div class="field">
              <label for="w-comm">Comentário e análise do estudante (separado do texto primário)</label>
              <textarea id="w-comm" rows="3" placeholder="Notas históricas, relação com passagens bíblicas e avaliação reformada…"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Catalogar no acervo</button>
          </form>

          <div class="stack">
            <div class="toolbar">
              <select id="mod-filter" style="flex:1;">
                <option value="ALL">Todos os 12 módulos (${works.length})</option>
                ${ctx.theologyModules.map((m) => `<option value="${m.id}" ${selectedModule === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
              </select>
            </div>
            ${filtered.length ? filtered.map((w) => {
              const mod = ctx.theologyModules.find((m) => m.id === w.traditionModuleId);
              return `
                <article class="card" data-work-id="${esc(w.id)}">
                  <div class="row-between" style="margin-bottom:0.35rem;">
                    <span class="badge badge-confessional">${esc(mod ? mod.name : w.traditionModuleId)}</span>
                    <span class="badge badge-neutral">${esc(w.licenseType || 'Licença não informada')}</span>
                  </div>
                  <h3>${esc(w.title)}</h3>
                  <div class="field-hint" style="margin-bottom:0.65rem;">
                    <strong>${esc(w.author)}</strong> · ${esc(w.era || 's/d')} · ${esc(w.language || '—')} · Ed.: ${esc(w.edition || '—')}
                    ${w.provenance ? `<br/>Procedência: ${esc(w.provenance)}` : ''}
                    ${w.sourceUrl ? ` · <a href="${esc(w.sourceUrl)}" target="_blank" rel="noopener noreferrer">Fonte original ↗</a>` : ''}
                  </div>
                  ${(w.biblicalRefs || []).length ? `
                    <div class="row" style="margin-bottom:0.65rem;">
                      ${w.biblicalRefs.map((ref) => `<span class="badge badge-scripture">${esc(ref)}</span>`).join('')}
                    </div>
                  ` : ''}
                  ${w.translationText ? `<details class="study-section-item" open><summary><span>Tradução para o Português</span><span class="badge badge-interpretation">Tradução</span></summary><div class="study-section-body reading-text" style="white-space:pre-wrap;">${esc(w.translationText)}</div></details>` : ''}
                  ${w.originalText ? `<details class="study-section-item"><summary><span>Texto Primário / Edição Original (Domínio Público)</span><span class="badge badge-scripture">Fonte Primária</span></summary><div class="study-section-body reading-text" style="white-space:pre-wrap;">${esc(w.originalText)}</div></details>` : ''}
                  ${w.commentary ? `<p class="reading-text" style="font-size:0.9rem; white-space:pre-wrap;"><strong>Nota Editorial / Comentário:</strong> ${esc(w.commentary)}</p>` : ''}
                  <button type="button" class="btn btn-sm btn-danger del-work-btn">Excluir</button>
                </article>
              `;
            }).join('') : `
              <div class="empty-state">
                <h3>Nenhuma obra catalogada neste filtro</h3>
                <p>Cataloge obras reais ou importe seu acervo do Coram Deo sem preencher com textos fictícios.</p>
              </div>
            `}
          </div>
        </div>
      `;

      panel.querySelector('#mod-filter').addEventListener('change', (e) => {
        selectedModule = e.target.value;
        render();
      });

      panel.querySelector('#work-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await dbPut('theologicalWorks', {
          id: uid('work'),
          title: panel.querySelector('#w-title').value.trim(),
          author: panel.querySelector('#w-author').value.trim(),
          era: panel.querySelector('#w-era').value.trim(),
          traditionModuleId: panel.querySelector('#w-mod').value,
          language: panel.querySelector('#w-lang').value.trim(),
          edition: panel.querySelector('#w-edition').value.trim(),
          licenseType: panel.querySelector('#w-license').value,
          provenance: panel.querySelector('#w-provenance').value.trim(),
          originalText: panel.querySelector('#w-orig').value.trim(),
          translationText: panel.querySelector('#w-trans').value.trim(),
          commentary: panel.querySelector('#w-comm').value.trim(),
          aiAnalysis: ''
        });
        showToast('Obra catalogada no acervo teológico.');
        render();
      });

      panel.querySelectorAll('.del-work-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Remover esta obra do catálogo?')) return;
          await dbDelete('theologicalWorks', btn.closest('[data-work-id]').dataset.workId);
          render();
        });
      });
    } else if (tab === 'gaps') {
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="gap-form" class="card">
            <div class="card-header"><h2>Registrar Lacuna Bibliográfica</h2></div>
            <p class="field-hint" style="margin-bottom:0.85rem;">
              Recomende aquisição de obra paga apenas quando acrescentar conhecimento relevante não coberto por fontes abertas ou pelo acervo existente.
            </p>
            <div class="field">
              <label for="g-topic">Tema ou lacuna identificada</label>
              <input id="g-topic" type="text" required placeholder="Ex.: Comentário exegético técnico sobre Hebreus" />
            </div>
            <div class="field">
              <label for="g-free">Fontes gratuitas / domínio público já verificadas</label>
              <input id="g-free" type="text" placeholder="Ex.: Calvino (CCEL), John Owen (DP)" />
            </div>
            <div class="field">
              <label for="g-paid">Obra paga candidata (se realmente necessária)</label>
              <input id="g-paid" type="text" placeholder="Autor, título, editora/edição" />
            </div>
            <div class="field">
              <label for="g-just">Justificativa de valor real</label>
              <textarea id="g-just" rows="3" placeholder="O que esta obra cobre que o acervo atual não supre?"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Registrar lacuna</button>
          </form>

          <div class="stack">
            ${gaps.length ? gaps.map((g) => `
              <article class="card" data-gap-id="${esc(g.id)}">
                <h3>${esc(g.topic)}</h3>
                ${g.freeAlternativesChecked ? `<p class="field-hint"><strong>Domínio público verificado:</strong> ${esc(g.freeAlternativesChecked)}</p>` : ''}
                ${g.recommendedPaidWork ? `<p style="font-size:0.88rem;"><strong>Aquisição avaliada:</strong> ${esc(g.recommendedPaidWork)}</p>` : ''}
                ${g.justification ? `<p style="font-size:0.86rem;">${esc(g.justification)}</p>` : ''}
                <button type="button" class="btn btn-sm btn-danger del-gap-btn">Remover</button>
              </article>
            `).join('') : `<div class="empty-state"><h3>Nenhuma lacuna registrada</h3><p>Mapeie o que falta na biblioteca antes de adquirir livros novos.</p></div>`}
          </div>
        </div>
      `;

      panel.querySelector('#gap-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await dbPut('bibliographicGaps', {
          id: uid('gap'),
          topic: panel.querySelector('#g-topic').value.trim(),
          freeAlternativesChecked: panel.querySelector('#g-free').value.trim(),
          recommendedPaidWork: panel.querySelector('#g-paid').value.trim(),
          justification: panel.querySelector('#g-just').value.trim()
        });
        showToast('Lacuna bibliográfica registrada.');
        render();
      });

      panel.querySelectorAll('.del-gap-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await dbDelete('bibliographicGaps', btn.closest('[data-gap-id]').dataset.gapId);
          render();
        });
      });
    } else {
      panel.innerHTML = `
        <div class="card-subtle" style="margin-bottom:1rem; font-size:0.86rem;">
          <strong>Curadoria de Fontes, Vídeos, Notas &amp; Bibliotecas:</strong> Materiais acadêmicos e confessionais verificados (cursos de seminário gratuitos, comentários modernos online, ferramentas de línguas originais, periódicos e bibliotecas em Domínio Público). Importe integralmente no banco offline apenas obras em Domínio Público ou licenças abertas compatíveis.
        </div>
        <div class="grid-2">
          ${ctx.digitalLibraries.map((lib) => `
            <article class="card">
              <div style="margin-bottom:0.35rem;">
                <span class="badge accent">${esc(lib.category || 'Bibliotecas Primárias')}</span>
              </div>
              <div class="row-between" style="margin-bottom:0.35rem;">
                <h3>${esc(lib.name)}</h3>
                <a href="${esc(lib.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">Abrir fonte ↗</a>
              </div>
              <p style="font-size:0.88rem;">${esc(lib.coverage)}</p>
              <div class="field-hint"><strong>Acesso / Licença:</strong> ${esc(lib.licenseProfile)}</div>
              <div class="field-hint" style="margin-top:0.25rem;"><strong>Idiomas:</strong> ${esc((lib.languages || []).join(', '))}</div>
            </article>
          `).join('')}
        </div>
      `;
    }

    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        tab = btn.dataset.tab;
        render();
      });
    });
  }

  render();
}
