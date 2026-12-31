// Adaptador preparado para integração futura com Tutor Socrático / IA.
// REGRA DE SEGURANÇA: Nunca armazenar ou expor chaves de API no cliente.
// REGRA EPISTEMOLÓGICA: Toda saída de IA deve ser marcada como camada "analise_ia",
// nunca misturada ao texto bíblico ou a fontes primárias.

export class SocraticTutorAdapter {
  constructor() {
    this.mode = 'offline-disabled';
    this.endpoint = null; // Futuro proxy autenticado no servidor do usuário
  }

  getStatus() {
    return {
      enabled: false,
      mode: this.mode,
      securityPolicy: 'Nenhuma chave de API é armazenada no navegador. Requer proxy backend opcional.',
      epistemicRule: 'Saídas serão rotuladas estritamente como "analise_ia", separadas de fontes primárias.'
    };
  }

  /**
   * Gera um roteiro de autoquestionamento socrático local (100% offline, determinístico)
   * enquanto o backend de IA não está conectado.
   */
  buildLocalSocraticPrompts({ reference = '', topic = '' } = {}) {
    const target = reference || topic || 'esta passagem ou tema';
    return [
      `1. Observação: O que o texto de ${target} afirma explicitamente, antes de qualquer inferência teológica?`,
      `2. Contexto imediato e canônico: Como o argumento anterior e o posterior restringem os sentidos possíveis?`,
      `3. História da redenção: Onde ${target} se situa no desdobramento da aliança (criação, queda, promessa, Cristo, consumação)?`,
      `4. Contraponto histórico: Como um leitor patrístico, um reformador do século XVI e um crítico moderno leriam esta passagem de modo distinto?`,
      `5. Honestidade intelectual: Qual evidência textual mais enfraquece a sua interpretação atual?`,
      `6. Autoexplicação: Você consegue explicar a tese central em um parágrafo claro, sem jargões?`
    ];
  }

  async requestRemoteSocraticReview() {
    throw new Error(
      'Tutor Socrático remoto ainda não conectado. Configure um proxy backend seguro sem expor chaves no navegador.'
    );
  }
}

export const socraticTutor = new SocraticTutorAdapter();
