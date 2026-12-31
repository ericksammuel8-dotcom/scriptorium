// Módulo 8 & Expansão — Grafo de Conhecimento Interativo
// Conecta: Passagens bíblicas ↔ autores ↔ obras ↔ conceitos ↔ movimentos históricos ↔ anotações pessoais.
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, showToast } from '../core/utils.js';

const NODE_TYPES = {
  passage: { label: 'Passagem Bíblica', color: '#7A2E2E' },
  author: { label: 'Autor', color: '#8E6D3B' },
  work: { label: 'Obra', color: '#394E66' },
  concept: { label: 'Conceito / Tema', color: '#2E5241' },
  movement: { label: 'Movimento Histórico', color: '#6E5138' },
  note: { label: 'Anotação Pessoal', color: '#5B5349' }
};

export async function renderKnowledgeGraph(container, ctx) {
  let filterType = 'ALL';

  async function render() {
    const [customNodes, edges, works, notes] = await Promise.all([
      dbGetAll('graphNodes'),
      dbGetAll('graphEdges'),
      dbGetAll('theologicalWorks'),
      dbGetAll('notes')
    ]);

    // Combina nós estruturais reais (conceitos espirituais, obras catalogadas, notas e nós criados pelo usuário)
    const autoNodes = [
      ...ctx.spiritualThemes.map((t) => ({ id: `theme:${t.id}`, type: 'concept', label: t.name, auto: true })),
      ...works.map((w) => ({ id: `work:${w.id}`, type: 'work', label: w.title, auto: true })),
      ...notes.slice(0, 15).map((n) => ({ id: `note:${n.id}`, type: 'note', label: n.title, auto: true }))
    ];

    const allNodes = [...customNodes, ...autoNodes];
    const visibleNodes = filterType === 'ALL' ? allNodes : allNodes.filter((n) => n.type === filterType);
    const visibleIds = new Set(visibleNodes.map((n) => n.id));
    const visibleEdges = edges.filter((e) => visibleIds.has(e.sourceId) && visibleIds.has(e.targetId));

    // Layout radial determinístico por tipo
    const W = 820;
    const H = 460;
    const cx = W / 2;
    const cy = H / 2;
    const positions = new Map();
    const nCount = Math.max(visibleNodes.length, 1);
    visibleNodes.forEach((node, i) => {
      const angle = (i / nCount) * Math.PI * 2 - Math.PI / 2;
      const ring = node.auto ? 175 : 105;
      positions.set(node.id, {
        x: Math.round(cx + Math.cos(angle) * ring),
        y: Math.round(cy + Math.sin(angle) * ring * 0.85)
      });
    });

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Módulo 8 · Conexões Canônicas e Intelectuais</div>
          <h1>Grafo de Conhecimento</h1>
          <p class="page-lead">
            Mapeie relações reais entre passagens bíblicas, autores, obras, conceitos, movimentos históricos e suas anotações pessoais.
          </p>
        </div>
      </section>

      <div class="toolbar">
        <select id="graph-type-filter">
          <option value="ALL">Todos os tipos de nó (${allNodes.length})</option>
          ${Object.entries(NODE_TYPES).map(([k, v]) =>
            `<option value="${k}" ${filterType === k ? 'selected' : ''}>${esc(v.label)}</option>`
          ).join('')}
        </select>
        <div class="row">
          ${Object.entries(NODE_TYPES).map(([, v]) =>
            `<span class="badge badge-neutral"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${v.color};margin-right:5px;"></span>${esc(v.label)}</span>`
          ).join('')}
        </div>
      </div>

      <div class="graph-canvas-wrap" style="margin-bottom:1.35rem;">
        <svg class="graph-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafo de Conhecimento do Scriptorium">
          <g>
            ${visibleEdges.map((e) => {
              const a = positions.get(e.sourceId);
              const b = positions.get(e.targetId);
              if (!a || !b) return '';
              const mx = Math.round((a.x + b.x) / 2);
              const my = Math.round((a.y + b.y) / 2);
              return `
                <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--border-strong)" stroke-width="1.5" />
                <text x="${mx}" y="${my - 4}" text-anchor="middle" font-size="10" fill="var(--ink-muted)">${esc(e.relation)}</text>
              `;
            }).join('')}
          </g>
          <g>
            ${visibleNodes.map((n) => {
              const pos = positions.get(n.id);
              const meta = NODE_TYPES[n.type] || NODE_TYPES.concept;
              const short = n.label.length > 22 ? `${n.label.slice(0, 20)}…` : n.label;
              return `
                <g class="graph-node" transform="translate(${pos.x},${pos.y})">
                  <circle r="10" fill="${meta.color}" stroke="var(--bg-elevated)" stroke-width="2"></circle>
                  <text y="22" text-anchor="middle">${esc(short)}</text>
                </g>
              `;
            }).join('')}
          </g>
        </svg>
      </div>

      <div class="grid-2" style="align-items:start;">
        <form id="node-form" class="card">
          <div class="card-header"><h3>Adicionar Nó ao Grafo</h3></div>
          <div class="grid-2">
            <div class="field">
              <label for="gn-type">Tipo de nó</label>
              <select id="gn-type">
                ${Object.entries(NODE_TYPES).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="gn-label">Nome / Referência</label>
              <input id="gn-label" type="text" required placeholder="Ex.: Rm 8.1–17, João Calvino, Reforma…" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Criar nó</button>
        </form>

        <form id="edge-form" class="card">
          <div class="card-header"><h3>Conectar Dois Nós</h3></div>
          <div class="grid-2">
            <div class="field">
              <label for="ge-src">Origem</label>
              <select id="ge-src" required>
                ${allNodes.map((n) => `<option value="${esc(n.id)}">[${esc(NODE_TYPES[n.type]?.label || n.type)}] ${esc(n.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="ge-tgt">Destino</label>
              <select id="ge-tgt" required>
                ${allNodes.map((n) => `<option value="${esc(n.id)}">[${esc(NODE_TYPES[n.type]?.label || n.type)}] ${esc(n.label)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field">
            <label for="ge-rel">Relação</label>
            <input id="ge-rel" type="text" required placeholder="Ex.: cita, comenta, desenvolve, influencia, contrasta" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Criar conexão</button>
        </form>
      </div>

      ${edges.length ? `
        <section class="card" style="margin-top:1.25rem;">
          <div class="card-header"><h3>Conexões Registradas (${edges.length})</h3></div>
          <div class="stack">
            ${edges.map((e) => {
              const s = allNodes.find((n) => n.id === e.sourceId)?.label || e.sourceId;
              const t = allNodes.find((n) => n.id === e.targetId)?.label || e.targetId;
              return `
                <div class="row-between card-subtle" data-edge-id="${esc(e.id)}">
                  <span><strong>${esc(s)}</strong> — <em>${esc(e.relation)}</em> → <strong>${esc(t)}</strong></span>
                  <button type="button" class="btn btn-sm btn-danger del-edge-btn">Remover</button>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      ` : ''}
    `;

    container.querySelector('#graph-type-filter').addEventListener('change', (e) => {
      filterType = e.target.value;
      render();
    });

    container.querySelector('#node-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      await dbPut('graphNodes', {
        id: uid('node'),
        type: container.querySelector('#gn-type').value,
        label: container.querySelector('#gn-label').value.trim()
      });
      showToast('Nó adicionado ao grafo.');
      render();
    });

    container.querySelector('#edge-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const sourceId = container.querySelector('#ge-src').value;
      const targetId = container.querySelector('#ge-tgt').value;
      if (sourceId === targetId) {
        showToast('Selecione dois nós diferentes.');
        return;
      }
      await dbPut('graphEdges', {
        id: uid('edge'),
        sourceId,
        targetId,
        relation: container.querySelector('#ge-rel').value.trim()
      });
      showToast('Conexão registrada no grafo.');
      render();
    });

    container.querySelectorAll('.del-edge-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await dbDelete('graphEdges', btn.closest('[data-edge-id]').dataset.edgeId);
        render();
      });
    });
  }

  render();
}
