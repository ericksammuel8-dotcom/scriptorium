// Utilitários compartilhados do Scriptorium

export const EPISTEMIC_LAYERS = {
  texto_biblico: {
    label: 'Texto Bíblico',
    short: 'Escritura',
    badgeClass: 'badge-scripture',
    description: 'Texto bíblico com tradução e edição citadas.'
  },
  interpretacao: {
    label: 'Interpretação Pessoal',
    short: 'Interpretação',
    badgeClass: 'badge-interpretation',
    description: 'Exegese e síntese elaboradas pelo estudante.'
  },
  tradicao_confessional: {
    label: 'Tradição Confessional',
    short: 'Confessional',
    badgeClass: 'badge-confessional',
    description: 'Confissões, catecismos e tradição histórica da Igreja.'
  },
  opiniao_academica: {
    label: 'Opinião Acadêmica',
    short: 'Acadêmica',
    badgeClass: 'badge-academic',
    description: 'Comentários exegéticos, hipóteses e debates eruditos.'
  },
  aplicacao_pessoal: {
    label: 'Aplicação Pessoal',
    short: 'Aplicação',
    badgeClass: 'badge-application',
    description: 'Exame de consciência, oração e obediência concreta.'
  },
  analise_ia: {
    label: 'Análise IA (Isolada)',
    short: 'IA',
    badgeClass: 'badge-ai',
    description: 'Camada futura estritamente separada de fontes primárias.'
  }
};

export const STUDY_STATUS = {
  nao_iniciado: 'Não iniciado',
  em_estudo: 'Em estudo profundo',
  revisao: 'Em revisão',
  concluido: 'Síntese concluída'
};

export function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function esc(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const escapeHtml = esc;

export function formatDateBR(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function downloadTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function showToast(message, type = 'info') {
  let host = document.getElementById('toast-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toast-host';
    host.className = 'toast-host';
    document.body.appendChild(host);
  }
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('visible'));
  setTimeout(() => {
    el.classList.remove('visible');
    setTimeout(() => el.remove(), 300);
  }, 3200);
}
