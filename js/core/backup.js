// Exportação/Importação JSON, Markdown e Importador Coram Deo.
import { exportDatabase, importDatabase, dbGetAll, dbPut } from './db.js';
import { uid, downloadTextFile, EPISTEMIC_LAYERS } from './utils.js';

export async function exportFullBackupJSON() {
  const snapshot = await exportDatabase();
  const stamp = new Date().toISOString().slice(0, 10);
  downloadTextFile(
    `scriptorium-backup-${stamp}.json`,
    JSON.stringify(snapshot, null, 2),
    'application/json'
  );
  return snapshot;
}

export async function importBackupJSON(fileText, mode = 'merge') {
  const parsed = JSON.parse(fileText);
  return importDatabase(parsed, { mode });
}

export function bookStudyToMarkdown(book, study, sectionsSchema) {
  const lines = [
    `# ${book.name} (${book.abbr}) — Estudo Aprofundado`,
    ``,
    `- **Testamento**: ${book.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'}`,
    `- **Seção Canônica**: ${book.section}`,
    `- **Capítulos**: ${book.chapters}`,
    `- **Status**: ${study?.status || 'nao_iniciado'}`,
    `- **Exportado em**: ${new Date().toISOString()}`,
    ``
  ];

  for (const sec of sectionsSchema) {
    const val = study?.sections?.[sec.key]?.trim();
    lines.push(`## ${sec.number}. ${sec.label}`);
    lines.push(val ? val : '_Ainda não preenchido._');
    lines.push('');
  }

  if (study?.pericopes?.length) {
    lines.push(`## Estudo de Capítulos e Perícopes`);
    for (const p of study.pericopes) {
      lines.push(`### ${p.reference}${p.title ? ` — ${p.title}` : ''}`);
      if (p.biblicalText) lines.push(`> **Texto bíblico (${p.translation || 'fonte não informada'}):** ${p.biblicalText}\n`);
      if (p.observation) lines.push(`**Observação e Exegese:**\n${p.observation}\n`);
      if (p.application) lines.push(`**Aplicação:**\n${p.application}\n`);
    }
  }

  return lines.join('\n');
}

export async function exportAllMarkdownArchive(booksCatalog, sectionsSchema) {
  const [studies, notes, works, prayers] = await Promise.all([
    dbGetAll('bookStudies'),
    dbGetAll('notes'),
    dbGetAll('theologicalWorks'),
    dbGetAll('prayers')
  ]);

  const parts = [
    `# Scriptorium — Exportação Editorial em Markdown`,
    `Exportado em: ${new Date().toISOString()}`,
    ``,
    `---`,
    ``
  ];

  if (studies.length) {
    parts.push(`# 1. Estudos de Livros Bíblicos\n`);
    for (const st of studies) {
      const book = booksCatalog.find((b) => b.id === st.id);
      if (book) {
        parts.push(bookStudyToMarkdown(book, st, sectionsSchema));
        parts.push('\n---\n');
      }
    }
  }

  if (notes.length) {
    parts.push(`# 2. Caderno Exegético\n`);
    for (const n of notes) {
      const layer = EPISTEMIC_LAYERS[n.epistemicLayer]?.label || n.epistemicLayer;
      parts.push(`## ${n.title}`);
      parts.push(`- **Referência**: ${n.reference || '—'} | **Camada**: ${layer} | **Tags**: ${(n.tags || []).join(', ') || '—'}`);
      if (n.sourceCitation) parts.push(`- **Fonte/Edição**: ${n.sourceCitation}`);
      parts.push(`\n${n.content || ''}\n\n---\n`);
    }
  }

  if (works.length) {
    parts.push(`# 3. Biblioteca Teológica e Espiritual Histórica (Acervo Coram Deo)\n`);
    for (const w of works) {
      parts.push(`## ${w.title} — ${w.author || 'Autor não informado'}`);
      parts.push(`- **Época**: ${w.era || '—'} | **Módulo**: ${w.traditionModuleId || '—'} | **Idioma**: ${w.language || '—'}`);
      parts.push(`- **Edição**: ${w.edition || '—'} | **Licença**: ${w.licenseType || '—'} | **Procedência**: ${w.provenance || '—'}`);
      if (w.originalText) parts.push(`\n### Texto Primário / Original\n${w.originalText}\n`);
      if (w.translationText) parts.push(`\n### Tradução Autorizada\n${w.translationText}\n`);
      if (w.commentary) parts.push(`\n### Comentário e Notas de Estudo\n${w.commentary}\n`);
      if (w.aiAnalysis) parts.push(`\n### Análise Assistida por IA (camada isolada)\n${w.aiAnalysis}\n`);
      parts.push('\n---\n');
    }
  }

  if (prayers.length) {
    parts.push(`# 4. Biblioteca de Orações Históricas\n`);
    for (const p of prayers) {
      parts.push(`## ${p.title} (${p.author || 'Anônimo'}, ${p.era || 's/d'})`);
      parts.push(`- **Fonte/Edição**: ${p.sourceEdition || '—'} | **Licença**: ${p.license || '—'}`);
      if (p.originalText) parts.push(`\n${p.originalText}\n`);
      if (p.translationText) parts.push(`\n**Tradução:**\n${p.translationText}\n`);
      parts.push('\n---\n');
    }
  }

  const stamp = new Date().toISOString().slice(0, 10);
  downloadTextFile(`scriptorium-acervo-${stamp}.md`, parts.join('\n'), 'text/markdown');
}

// Importador Coram Deo: ingere arquivos Markdown/Texto preservando texto primário e procedência
export async function importCoramDeoMarkdown(fileName, content, options = {}) {
  const target = options.target || 'theologicalWorks';
  const traditionModuleId = options.traditionModuleId || 'reforma';
  const licenseType = options.licenseType || 'Acervo Pessoal / Verificar Licença';

  // Extrai possível cabeçalho frontmatter YAML simples (--- ... ---)
  const meta = {};
  let body = content;
  const fmMatch = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (fmMatch) {
    for (const line of fmMatch[1].split('\n')) {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const k = line.slice(0, idx).trim().toLowerCase();
        const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        meta[k] = v;
      }
    }
    body = fmMatch[2];
  }

  const headingMatch = body.match(/^#\s+(.+)$/m);
  const title = meta.title || meta.titulo || (headingMatch ? headingMatch[1].trim() : fileName.replace(/\.(md|txt)$/i, ''));

  if (target === 'notes') {
    return dbPut('notes', {
      id: uid('note'),
      title,
      reference: meta.reference || meta.referencia || '',
      bookId: meta.bookid || '',
      epistemicLayer: meta.layer || 'interpretacao',
      tags: meta.tags ? meta.tags.split(',').map((t) => t.trim()).filter(Boolean) : ['coram-deo'],
      sourceCitation: meta.source || `Importado do acervo Coram Deo (${fileName})`,
      content: body.trim()
    });
  }

  return dbPut('theologicalWorks', {
    id: uid('work'),
    title,
    author: meta.author || meta.autor || 'A catalogar (Coram Deo)',
    era: meta.era || meta.epoca || '',
    traditionModuleId: meta.module || traditionModuleId,
    genre: meta.genre || meta.genero || 'Pesquisa / Documento Coram Deo',
    themes: meta.themes ? meta.themes.split(',').map((t) => t.trim()).filter(Boolean) : [],
    language: meta.language || meta.idioma || 'pt',
    edition: meta.edition || meta.edicao || 'Importação local',
    location: `Arquivo importado: ${fileName}`,
    sourceUrl: meta.url || '',
    licenseType: meta.license || meta.licenca || licenseType,
    provenance: meta.provenance || `Acervo Coram Deo — ${fileName}`,
    isPrimarySource: meta.primary === 'true',
    originalText: meta.primary === 'true' ? body.trim() : '',
    translationText: '',
    commentary: meta.primary === 'true' ? '' : body.trim(),
    aiAnalysis: ''
  });
}
