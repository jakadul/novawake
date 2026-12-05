// The run as a strip: a time axis from launch to the end, the nova stages shaded along it, and a mark
// for each key, dilemma answer, refit and world lost, labelled above or below so they never collide.

import { heading, label } from './panel-kit.js';
import { INK, TEAL, CORAL, AMBER, SLATE } from '../config/palette.js';
import { timelineMarks } from '../chronicle/run-chronicle.js';
import { fmtClock } from '../core/vec.js';
import { NOVA } from '../config/tuning.js';

const TONE = { key: AMBER, choice: TEAL, refit: TEAL, lost: CORAL, nova: '#ff9a3c', gate: TEAL };

export function drawTimeline(ctx, G, x, y, w) {
  heading(ctx, 'The run, moment by moment', x, y);
  const end = Math.max(30, G.t);
  const ax = x, ay = y + 42, aw = w;
  NOVA.stages.forEach((s, i) => {
    const s0 = Math.min(end, s.at), s1 = Math.min(end, NOVA.stages[i + 1]?.at ?? end);
    if (s1 <= s0) return;
    ctx.fillStyle = ['rgba(233,162,59,0.18)', 'rgba(224,86,59,0.22)', 'rgba(200,52,42,0.3)'][i];
    ctx.fillRect(ax + (s0 / end) * aw, ay - 5, ((s1 - s0) / end) * aw, 10);
  });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + aw, ay); ctx.stroke();
  label(ctx, `launch 0:00 → end ${fmtClock(end)} · shading = nova stages I, II, III`, ax + aw, y, 9.5, SLATE, 'right', 'bold');
  // Labels go in four lanes (two above the axis, two below); each takes the first lane with room for it,
  // and a mark with no room left keeps its dot but drops its label.
  const marks = timelineMarks(G, 9);
  const lanes = [ay - 12, ay + 22, ay - 26, ay + 36];
  const laneEnd = lanes.map(() => -Infinity);
  ctx.font = 'bold 9.5px sans-serif';
  for (const m of marks) {
    const mx = ax + (m.t / end) * aw;
    const tone = TONE[m.kind] || INK;
    ctx.fillStyle = tone;
    ctx.beginPath(); ctx.arc(mx, ay, 4.5, 0, Math.PI * 2); ctx.fill();
    const text = `${fmtClock(m.t)} ${m.text.length > 30 ? m.text.slice(0, 29) + '…' : m.text}`;
    const tw = ctx.measureText(text).width + 10;
    let left = Math.max(ax, Math.min(ax + aw - tw, mx - tw / 2));
    const lane = laneEnd.findIndex((e) => e < left);
    if (lane < 0) continue;
    laneEnd[lane] = left + tw;
    ctx.strokeStyle = tone;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(mx, ay); ctx.lineTo(mx, lanes[lane] + (lanes[lane] < ay ? 3 : -10)); ctx.stroke();
    label(ctx, text, left + 5, lanes[lane], 9.5, tone === '#ff9a3c' ? CORAL : tone, 'left', 'bold');
  }
}
