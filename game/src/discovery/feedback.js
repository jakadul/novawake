// Short-lived feedback: score toasts that slide in on the left, and Wren — the ship's navigator — talking back.

export function toast(G, text, value = '', tone = 'teal') {
  G.toasts.unshift({ text, value, tone, born: G.t });
  if (G.toasts.length > 5) G.toasts.length = 5;
}

export function say(G, line, seconds = 6) {
  G.voice = { line, until: G.t + seconds, born: G.t };
}

export function pruneFeedback(G) {
  G.toasts = G.toasts.filter((t) => G.t - t.born < 6);
  if (G.voice && G.t > G.voice.until) G.voice = null;
}

export function floatText(G, x, y, text, tone = 'teal') {
  G.floaters.push({ x, y, text, tone, born: G.t });
  if (G.floaters.length > 12) G.floaters.shift();
}
