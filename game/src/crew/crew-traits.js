// What each crew trait does to the Moth while its keeper's nerve holds. A crew member whose morale falls
// below SHAKEN stops pulling their weight: their trait goes dark until morale climbs back.

export const SHAKEN = 35;
export const UNEASY = 55;

export const TRAITS = {
  steady: { label: 'Steady hands', text: 'burns cost 12% less fuel', short: '−12% fuel' },
  reader: { label: 'Star-reader', text: 'surveys pay 15% more data', short: '+15% data' },
  patcher: { label: 'Patcher', text: 'mends 1 hull every 4 s', short: 'mends hull' },
  ears: { label: 'Long ears', text: 'scans reach 25% further', short: '+25% scan' },
  hearth: { label: 'Keeps the hearth', text: 'crew morale losses halved', short: 'calm crew' },
};

export function traitActive(G, key) {
  return (G.crew || []).some((c) => c.trait === key && c.morale >= SHAKEN);
}

export function burnFuelFactor(G) {
  return traitActive(G, 'steady') ? 0.88 : 1;
}

export function surveyDataFactor(G) {
  return traitActive(G, 'reader') ? 1.15 : 1;
}

export function scanReachFactor(G) {
  return traitActive(G, 'ears') ? 1.25 : 1;
}

export function hullMendPerSecond(G) {
  return traitActive(G, 'patcher') ? 0.25 : 0;
}

export function moraleLossFactor(G) {
  return traitActive(G, 'hearth') ? 0.5 : 1;
}

export function moodWord(morale) {
  return morale >= 80 ? 'eager' : morale >= UNEASY ? 'steady' : morale >= SHAKEN ? 'uneasy' : 'shaken';
}
