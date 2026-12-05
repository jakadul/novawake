// Small inked portraits for the crew: a head, hair, a collar in the post's colour, and a mood mouth that
// turns down as morale falls. Six faces, drawn with paths, no image files.

const SKIN = ['#f0c9a0', '#d9a273', '#b97a4e', '#8d5a3b', '#6b4029', '#e8b48c'];
const HAIR = ['#2b2230', '#6a3b22', '#c98a3c', '#3c2a1e', '#8a8a8a', '#a33b2a'];
const POST = { Pilot: '#e0563b', Navigator: '#2b8f8a', Engineer: '#c98219', Signals: '#5d8a3a', Cook: '#6c6378' };

export function drawPortrait(ctx, member, x, y, r) {
  const f = member.face % 6;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#fbf5e6';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = POST[member.role] || '#6c6378';
  ctx.beginPath();
  ctx.ellipse(x, y + r * 1.05, r * 0.85, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SKIN[f];
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.05, r * 0.42, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = HAIR[(f + member.id) % 6];
  ctx.beginPath();
  if (f % 2) ctx.ellipse(x, y - r * 0.42, r * 0.46, r * 0.26, 0, Math.PI, Math.PI * 2);
  else ctx.arc(x, y - r * 0.2, r * 0.48, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#231c2c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  // Eyes and a mouth that reads the mood.
  ctx.fillStyle = '#231c2c';
  ctx.fillRect(x - r * 0.2, y - r * 0.1, r * 0.08, r * 0.1);
  ctx.fillRect(x + r * 0.12, y - r * 0.1, r * 0.08, r * 0.1);
  const bend = (member.morale - 50) / 50;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.16, y + r * 0.2);
  ctx.quadraticCurveTo(x, y + r * 0.2 + bend * r * 0.14, x + r * 0.16, y + r * 0.2);
  ctx.lineWidth = 1.2;
  ctx.stroke();
}
