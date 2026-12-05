// The campaign: five sectors of the same dying cluster, one Far Gate leading into the next. Each sector's
// nova burns faster; the Moth keeps its refits and the score carries over.

import { setNovaPace } from '../nova/nova-clock.js';
import { UPGRADES } from '../ship/ship-upgrades.js';
import { createCrew } from '../crew/crew-roster.js';
import { makeRng } from '../core/rng.js';

export const SECTORS = 5;
export const SECTOR_NAMES = ['Halcyon Reach', 'Cinder Verge', 'Ossuary Drift', 'Lantern Deep', 'The Last Shoal'];

export function newCampaign() {
  return { index: 1, upgrades: [], banked: 0 };
}

export function paceFor(index) {
  return 1 + (index - 1) * 0.12;
}

// Applies a campaign's state to a fresh run: the sector's nova pace and the refits carried in.
export function enterSector(G, campaign) {
  G.campaign = campaign;
  // The crew signs on in sector 1 and flies the whole campaign; morale carries through each gate.
  G.crew = campaign.crew ? campaign.crew.map((c) => ({ ...c })) : createCrew(makeRng(G.seed ^ 0xc4e3));
  setNovaPace(paceFor(campaign.index));
  for (const id of campaign.upgrades) {
    const u = UPGRADES.find((x) => x.id === id);
    if (u && u.id !== 'patch') { u.apply(G.ship); G.upgrades.push({ id: u.id, name: u.name }); }
  }
}

export function nextCampaign(G) {
  const c = G.campaign;
  return {
    index: c.index + 1,
    upgrades: G.upgrades.map((u) => u.id).filter((id) => id !== 'patch'),
    banked: c.banked + (G.result?.total || 0),
    crew: G.crew.map((m) => ({ ...m, morale: Math.min(100, m.morale + 6) })),
  };
}

export function sectorLabel(G) {
  const c = G.campaign || { index: 1 };
  return `${SECTOR_NAMES[c.index - 1]} · sector ${c.index}/${SECTORS}`;
}
