// Algoritmo de Repetição Espaçada SM-2 adaptado para estudo teológico e exegético.
// Qualidades: 1 = Novamente, 2 = Difícil, 3 = Bom, 4 = Fácil.

export function createCardDefaults(card) {
  return {
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
    nextReview: new Date().toISOString(),
    lastReview: null,
    totalReviews: 0,
    ...card
  };
}

export function reviewCard(card, quality) {
  const qMap = { 1: 1, 2: 3, 3: 4, 4: 5 };
  const q = qMap[quality] ?? 4;

  let repetitions = card.repetitions || 0;
  let interval = card.interval || 0;
  let easeFactor = typeof card.easeFactor === 'number' ? card.easeFactor : 2.5;

  if (q < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    if (quality === 2) {
      interval = Math.max(1, Math.round(interval * 0.8));
    } else if (quality === 4) {
      interval = Math.max(interval + 1, Math.round(interval * 1.3));
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    Number((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2))
  );

  const next = new Date();
  next.setDate(next.getDate() + interval);

  return {
    ...card,
    repetitions,
    interval,
    easeFactor,
    lastReview: new Date().toISOString(),
    nextReview: next.toISOString(),
    totalReviews: (card.totalReviews || 0) + 1
  };
}

export function isDue(card, now = new Date()) {
  if (!card.nextReview) return true;
  return new Date(card.nextReview) <= now;
}
