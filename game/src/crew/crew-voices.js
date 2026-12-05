// What the crew says when a dilemma lands: each post argues for the option its trait and fear favour,
// so the card shows who wants what before you choose.

import { crewMember, firstName } from './crew-roster.js';

const LEANS = {
  lifeboat: [['Cook', 'Nobody gets left to the wake.'], ['Pilot', 'Every second there, the front gains.']],
  flare: [['Engineer', "I can't patch a hull that melts."], ['Navigator', 'Shelter and we lose the next window.']],
  cache: [['Engineer', 'Fuel is fuel. Take all of it.'], ['Navigator', 'Her logs are worth more than fuel.']],
  rumour: [['Signals', 'I can hear it. Give me the mast.'], ['Pilot', 'Chasing ghosts on a half tank?']],
  mutiny: [['Cook', "A hot meal and the truth. They'll hold."], ['Pilot', 'Turn back and we all burn.']],
};

export function voicesFor(G, eventId) {
  return (LEANS[eventId] || []).map(([role, line]) => {
    const m = crewMember(G, role);
    return { who: firstName(m), role, line, morale: m ? m.morale : 70 };
  });
}
