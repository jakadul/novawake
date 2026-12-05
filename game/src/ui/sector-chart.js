// The sector chart (M): the whole sector on one sheet — every known site with what a trip there costs,
// the nova front now and where it will be in one and two minutes, the Far Gate, and the Moth.
// Click a site to make it the waypoint. The game keeps running behind it.

import { panel, heading, title, label, chip } from './panel-kit.js';
import { SECTOR, STAR } from '../config/tuning.js';
import { TEAL, CORAL, AMBER, INK, PAPER } from '../config/palette.js';
import { font, SANS, SERIF } from '../config/fonts.js';
import { frontRadiusAt } from '../nova/nova-clock.js';
import { routeTo } from '../navigation/route-cost.js';
import { isKeySite, kindOf } from '../world/site-kinds.js';
import { fmtClock, fmtDist } from '../core/vec.js';
import { waypointTarget } from '../navigation/waypoint.js';
import { sectorLabel, SECTORS, SECTOR_NAMES, paceFor } from '../goals/campaign.js';

export function chartFrame(vw, vh) {
  const x = 24, y = 24, w = vw - 48, h = vh - 48;
  const mx = x + 16, my = y + 54, mw = w - 300, mh = h - 70;
  const k = Math.min(mw / (SECTOR.width + 1400), mh / SECTOR.height);
  return { x, y, w, h, mx, my, mw, mh, k, ox: mx + 1400 * k, oy: my };
}

export function chartToScreen(f, wx, wy) {
  return { x: f.ox + wx * f.k, y: f.oy + wy * f.k };
}

export function drawSectorChart(ctx, G, vw, vh) {
  const f = chartFrame(vw, vh);
  ctx.fillStyle = 'rgba(10,8,20,0.82)';
  ctx.fillRect(0, 0, vw, vh);
  panel(ctx, f.x, f.y, f.w, f.h, { fill: PAPER });
  title(ctx, 'Sector chart', f.x + 18, f.y + 32, 22, INK);
  label(ctx, `${sectorLabel(G)} · ${G.sites.filter((s) => s.revealed).length} of ${G.sites.length} sites known · click a site to set the waypoint · M to close`, f.x + 180, f.y + 30, 12, '#6c6378');

  ctx.save();
  ctx.beginPath(); ctx.rect(f.mx, f.my, f.mw, f.mh); ctx.clip();
  ctx.fillStyle = '#17112a';
  ctx.fillRect(f.mx, f.my, f.mw, f.mh);
  ctx.strokeStyle = 'rgba(241,231,208,0.08)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= SECTOR.width; gx += 1000) { const p = chartToScreen(f, gx, 0); ctx.beginPath(); ctx.moveTo(p.x, f.my); ctx.lineTo(p.x, f.my + f.mh); ctx.stroke(); }
  for (let gy = 0; gy <= SECTOR.height; gy += 1000) { const p = chartToScreen(f, 0, gy); ctx.beginPath(); ctx.moveTo(f.mx, p.y); ctx.lineTo(f.mx + f.mw, p.y); ctx.stroke(); }
  const sc = chartToScreen(f, STAR.x, STAR.y);
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath(); ctx.arc(sc.x, sc.y, STAR.radius * f.k, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,70,40,0.32)';
  ctx.beginPath(); ctx.arc(sc.x, sc.y, G.nova.radius * f.k, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff1d6';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(sc.x, sc.y, G.nova.radius * f.k, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([6, 6]);
  ctx.font = font(11, SANS, 'bold');
  ctx.textAlign = 'left';
  for (const [dt, a] of [[60, 0.75], [120, 0.45]]) {
    const r = frontRadiusAt(G.t + dt) * f.k;
    ctx.strokeStyle = `rgba(255,150,90,${a})`;
    ctx.beginPath(); ctx.arc(sc.x, sc.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(255,170,120,${a + 0.2})`;
    ctx.fillText(`front +${dt / 60}:00`, sc.x + r * Math.cos(-0.62) + 4, sc.y + r * Math.sin(-0.62));
  }
  ctx.setLineDash([]);
  for (const b of G.belts) {
    ctx.strokeStyle = 'rgba(170,150,130,0.35)';
    ctx.lineWidth = (b.outer - b.inner) * f.k;
    ctx.beginPath(); ctx.arc(sc.x, sc.y, ((b.inner + b.outer) / 2) * f.k, -b.span, b.span); ctx.stroke();
  }
  ctx.restore();

  const tg = waypointTarget(G);
  const ship = chartToScreen(f, G.ship.x, G.ship.y);
  if (tg) {
    const p = chartToScreen(f, tg.x, tg.y);
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(ship.x, ship.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  G.chartHits = [];
  for (const s of G.sites) {
    if (!s.revealed) continue;
    const p = chartToScreen(f, s.x, s.y);
    const rr = Math.max(4, s.r * f.k * 1.6);
    ctx.fillStyle = s.lost ? '#7a2a22' : s.charted ? TEAL : isKeySite(s) ? AMBER : s.tone[0];
    ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = s.lost ? '#d9876a' : PAPER;
    ctx.font = font(10.5, SANS, 'bold');
    ctx.textAlign = 'left';
    ctx.fillText(s.name + (isKeySite(s) && !s.charted ? ' ✦' : ''), p.x + rr + 3, p.y + 3);
    G.chartHits.push({ x: p.x, y: p.y, r: rr + 8, site: s });
  }
  const gp = chartToScreen(f, G.gate.x, G.gate.y);
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(gp.x, gp.y, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = AMBER;
  ctx.font = font(12, SERIF, 'bold');
  ctx.fillText('FAR GATE', gp.x - 30, gp.y + 24);
  G.chartHits.push({ x: gp.x, y: gp.y, r: 16, site: 'gate' });
  ctx.fillStyle = '#fff8ec';
  ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.arc(ship.x, ship.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff8ec';
  ctx.font = font(11, SANS, 'bold');
  ctx.fillText('MOTH', ship.x + 9, ship.y - 7);

  drawRouteTable(ctx, G, f);
}

function drawRouteTable(ctx, G, f) {
  const x = f.x + f.w - 276, y = f.my;
  heading(ctx, 'Routes from here', x, y + 10, 11);
  label(ctx, 'dist · fuel · trip · front', x + 262, y + 10, 10, '#6c6378', 'right');
  const rows = G.sites.filter((s) => s.revealed && !s.charted && !s.lost)
    .map((s) => ({ s, r: routeTo(G, s) }))
    .sort((a, b) => a.r.dist - b.r.dist)
    .slice(0, 11);
  rows.forEach(({ s, r }, i) => {
    const yy = y + 34 + i * 34;
    const tone = r.verdict === 'safe' ? TEAL : r.verdict === 'tight' ? AMBER : CORAL;
    ctx.fillStyle = tone;
    ctx.fillRect(x, yy - 12, 4, 28);
    label(ctx, s.name + (isKeySite(s) ? ' ✦' : ''), x + 10, yy, 12, INK, 'left', 'bold');
    label(ctx, kindOf(s).label, x + 262, yy, 10.5, '#6c6378', 'right');
    label(ctx, `${fmtDist(r.dist)} · ${Math.round(r.fuel)}f · ${fmtClock(r.eta)} · front ${fmtClock(r.novaIn)}`, x + 10, yy + 14, 11, tone, 'left', 'bold');
  });
  const gr = routeTo(G, G.gate);
  const yy = y + 34 + rows.length * 34 + 8;
  chip(ctx, `FAR GATE · ${fmtDist(gr.dist)} · ${G.keys}/3 keys · falls in ${fmtClock(gr.novaIn)}`, x, yy, AMBER, 11);
  drawLegend(ctx, x, yy + 48);
  drawCampaign(ctx, G, x, f.y + f.h - 132);
}

const LEGEND = [
  [TEAL, 'charted · data banked'], [AMBER, 'gate key site ✦ · uncharted'],
  ['#8fae5f', 'uncharted world'], ['#7a2a22', 'swallowed by the nova'],
];

function drawLegend(ctx, x, y) {
  heading(ctx, 'Key', x, y, 11);
  LEGEND.forEach(([c, t], i) => {
    const yy = y + 20 + i * 18;
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x + 6, yy - 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
    label(ctx, t, x + 18, yy, 11, INK);
  });
  const yy = y + 20 + LEGEND.length * 18;
  ctx.strokeStyle = '#ff9a5a'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(x, yy - 4); ctx.lineTo(x + 12, yy - 4); ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, 'where the front will be in 1 and 2 min', x + 18, yy, 11, INK);
}

// The campaign strip: five sectors to the last shoal, this one lit, the cleared ones ticked.
function drawCampaign(ctx, G, x, y) {
  const c = G.campaign || { index: 1, banked: 0, upgrades: [] };
  heading(ctx, 'Campaign', x, y, 11);
  label(ctx, `banked ${c.banked.toLocaleString('en-US')}`, x + 262, y, 10.5, '#6c6378', 'right', 'bold');
  for (let i = 0; i < SECTORS; i++) {
    const yy = y + 20 + i * 19;
    const done = i + 1 < c.index, here = i + 1 === c.index;
    ctx.fillStyle = done ? TEAL : here ? CORAL : 'rgba(35,28,44,0.18)';
    ctx.fillRect(x, yy - 11, 22, 15);
    label(ctx, done ? '✓' : String(i + 1), x + 11, yy, 10.5, done || here ? '#fff8ec' : INK, 'center', 'bold');
    label(ctx, SECTOR_NAMES[i], x + 30, yy, 11.5, here ? CORAL : INK, 'left', here ? 'bold' : 'normal');
    label(ctx, done ? 'cleared' : here ? 'you are here' : `nova ×${paceFor(i + 1).toFixed(2)}`, x + 262, yy, 10.5, '#6c6378', 'right');
  }
}

export function chartClick(G, sx, sy) {
  for (const h of G.chartHits || []) {
    if (Math.hypot(sx - h.x, sy - h.y) < h.r) return h.site;
  }
  return null;
}
