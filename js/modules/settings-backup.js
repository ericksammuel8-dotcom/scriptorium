// Backup, Restauração, Exportação Markdown, Importador Coram Deo e Status do Tutor Socrático
import { exportFullBackupJSON, importBackupJSON, exportAllMarkdownArchive, importCoramDeoMarkdown } from '../core/backup.js';
import { socraticTutor } from '../core/ai-adapter.js';
import { getMeta } from '../core/db.js';
import { esc, formatDateBR, showToast } from '../core/utils.js';

export async function renderSettingsBackup(container, ctx) {
  const lastBackup = await getMeta('lastBackupAt', null);
  const aiStatus = socraticTutor.getStatus();

  container.innerHTML = `
    <section class="page-header">
      <div>
        <div class="page-eyebrow">Preservação de Dados · Offline-First</div>
        <h1>Backup, Importação Coram Deo &amp; IA Futura</h1>
        <p class="page-lead">
          Seus dados pertencem exclusivamente a você em <span class="mono">IndexedDB</span>. Exporte cópias integrais em JSON ou Markdown
          e importe arquivos do projeto Coram Deo sem perder metadados ou procedência.
        </p>
      </div>
    </section>

    <div class="grid-2" style="margin-bottom:1.35rem; align-items:start;">
      <section class="card">
        <div class="card-header">
          <h2>Exportar &amp; Backup</h2>
          <span class="field-hint">Último: ${lastBackup ? formatDateBR(lastBackup) : 'nunca'}</span>
        </div>
        <p style="font-size:0.88rem;">
          O backup em JSON preserva integralmente estudos de livros, perícopes, caderno, flashcards (com histórico SM-2), acervo teológico e grafo.
        </p>
        <div class="row" style="margin-top:0.85rem;">
          <button type="button" id="btn-export-json" class="btn btn-primary">Baixar Backup JSON</button>
          <button type="button" id="btn-export-md" class="btn">Exportar Acervo em Markdown</button>
        </div>
      </section>

      <section class="card">
        <div class="card-header"><h2>Restaurar Backup JSON</h2></div>
        <div class="field">
          <label for="restore-mode">Modo de restauração</label>
          <select id="restore-mode">
            <option value="merge">Mesclar (preserva dados atuais e adiciona/atualiza do backup)</option>
            <option value="replace">Substituir tudo (sobrescreve o banco local atual)</option>
          </select>
        </div>
        <div class="field">
          <label for="restore-file">Selecionar arquivo .json do Scriptorium</label>
          <input id="restore-file" type="file" accept=".json,application/json" />
        </div>
        <button type="button" id="btn-restore-json" class="btn">Restaurar backup</button>
      </section>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div class="card-header">
          <h2>Importador Coram Deo (.md / .txt)</h2>
          <span class="badge badge-confessional">Preserva Procedência</span>
        </div>
        <p style="font-size:0.88rem;">
          Selecione um ou mais arquivos Markdown ou texto do projeto <strong>Coram Deo</strong>. Frontmatter YAML (autor, título, época, licença, fonte) é reconhecido automaticamente.
        </p>
        <div class="grid-2">
          <div class="field">
            <label for="cd-target">Destino no Scriptorium</label>
            <select id="cd-target">
              <option value="theologicalWorks">Biblioteca Teológica (Obras/Pesquisas)</option>
              <option value="notes">Caderno Exegético (Notas)</option>
            </select>
          </div>
          <div class="field">
            <label for="cd-module">Módulo padrão</label>
            <select id="cd-module">
              ${ctx.theologyModules.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="cd-files">Arquivos do Coram Deo (.md, .txt)</label>
          <input id="cd-files" type="file" multiple accept=".md,.txt,text/markdown,text/plain" />
        </div>
        <button type="button" id="btn-import-cd" class="btn btn-primary">Importar arquivos selecionados</button>
      </section>

      <section class="card">
        <div class="card-header">
          <h2>Módulo 19 — Tutor Socrático (Futuro)</h2>
          <span class="badge badge-ai">${esc(aiStatus.mode)}</span>
        </div>
        <p style="font-size:0.88rem;">
          A plataforma já possui o adaptador modular <span class="mono">js/core/ai-adapter.js</span> preparado para integração futura com IA socrática.
        </p>
        <ul style="margin:0; padding-left:1.2rem; font-size:0.86rem; color:var(--ink-secondary);">
          <li><strong>Segurança:</strong> ${esc(aiStatus.securityPolicy)}</li>
          <li><strong>Epistemologia:</strong> ${esc(aiStatus.epistemicRule)}</li>
          <li><strong>Uso atual:</strong> Roteiro de autoquestionamento socrático disponível 100% offline dentro de cada livro bíblico.</li>
        </ul>
      </section>
    </div>
  `;

  container.querySelector('#btn-export-json').addEventListener('click', async () => {
    await exportFullBackupJSON();
    showToast('Backup JSON exportado com sucesso.');
    renderSettingsBackup(container, ctx);
  });

  container.querySelector('#btn-export-md').addEventListener('click', async () => {
    await exportAllMarkdownArchive(ctx.books, ctx.studySectionsSchema);
    showToast('Acervo exportado em Markdown.');
  });

  container.querySelector('#btn-restore-json').addEventListener('click', async () => {
    const fileInput = container.querySelector('#restore-file');
    const file = fileInput.files?.[0];
    if (!file) {
      showToast('Selecione um arquivo .json primeiro.');
      return;
    }
    const mode = container.querySelector('#restore-mode').value;
    if (mode === 'replace' && !confirm('Substituir todos os dados locais atuais pelo arquivo de backup?')) return;
    try {
      const text = await file.text();
      const res = await importBackupJSON(text, mode);
      showToast(`Restauração concluída: ${res.importedCount} registros importados (${res.mode}).`);
    } catch (err) {
      showToast(`Erro ao restaurar: ${err.message}`);
    }
  });

  container.querySelector('#btn-import-cd').addEventListener('click', async () => {
    const files = [...(container.querySelector('#cd-files').files || [])];
    if (!files.length) {
      showToast('Selecione ao menos um arquivo .md ou .txt.');
      return;
    }
    const target = container.querySelector('#cd-target').value;
    const traditionModuleId = container.querySelector('#cd-module').value;
    let count = 0;
    for (const f of files) {
      const text = await f.text();
      await importCoramDeoMarkdown(f.name, text, { target, traditionModuleId });
      count += 1;
    }
    showToast(`${count} arquivo(s) do Coram Deo importado(s) com procedência preservada.`);
  });
}
