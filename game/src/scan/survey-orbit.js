// Surveying: from orbit, hold E and the Moth maps the site below. Let go and the survey slips back.

import { SURVEY } from '../config/tuning.js';
import { orbitedSite } from '../ship/orbit-lock.js';
import { applyDiscovery } from '../discovery/apply-discovery.js';

export function updateSurvey(G, input, dt) {
  const site = orbitedSite(G);
  const sv = G.survey;
  sv.siteId = site && !site.charted ? site.id : null;
  if (sv.siteId == null) { sv.progress = 0; return; }
  if (input.survey) {
    sv.progress += dt / SURVEY.seconds;
    if (sv.progress >= 1) {
      sv.progress = 0;
      applyDiscovery(G, site);
    }
  } else {
    sv.progress = Math.max(0, sv.progress - dt * 0.6);
  }
}
