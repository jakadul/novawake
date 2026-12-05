// The five hands aboard the Moth: one per post, each with a name drawn from the sector seed, a trait
// that bends the run, a fear the nova can feed, and a morale that starts at 72.

const POSTS = [
  { role: 'Pilot', trait: 'steady', names: ['Wren Okafor', 'Tamsin Rhee', 'Bodhi Lasker', 'Nell Abara'] },
  { role: 'Navigator', trait: 'reader', names: ['Ilse Varga', 'Oren Pask', 'Mira Holloway', 'Juno Sefton'] },
  { role: 'Engineer', trait: 'patcher', names: ['Dov Marsh', 'Hattie Crane', 'Rook Adeyemi', 'Pim Calloway'] },
  { role: 'Signals', trait: 'ears', names: ['Pell Arno', 'Sunniva Brask', 'Teo Marchetti', 'Ada Kwan'] },
  { role: 'Cook', trait: 'hearth', names: ['Saoirse Kade', 'Gus Ferrante', 'Lio Batten', 'Marta Quill'] },
];

const FEARS = ['lost worlds', 'the dark', 'running dry', 'a broken hull', 'leaving people behind'];

export function createCrew(rng) {
  const fears = FEARS.slice();
  return POSTS.map((post, i) => {
    const f = fears.splice(Math.floor(rng.next() * fears.length), 1)[0];
    return {
      id: i,
      name: post.names[Math.floor(rng.next() * post.names.length)],
      role: post.role,
      trait: post.trait,
      fear: f,
      morale: 72,
      face: Math.floor(rng.next() * 6),
      said: '',
    };
  });
}

export function crewMember(G, role) {
  return (G.crew || []).find((c) => c.role === role);
}

export function firstName(member) {
  return member ? member.name.split(' ')[0] : 'Someone';
}

export function averageMorale(G) {
  const crew = G.crew || [];
  return crew.length ? crew.reduce((a, c) => a + c.morale, 0) / crew.length : 70;
}
