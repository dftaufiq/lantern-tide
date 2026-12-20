// The nine harbour channels of one Lantern Tide night, and the twelve dockside refits.
// Every channel lights two lanterns (18 in all); three fog banks race the later channels.

export const CHANNELS = [
  { name: 'Ember Reach', goal: 'Light the chain in order', wind: 4, fog: 0, curve: 0.12, par: 95 },
  { name: 'Saltmarket Cut', goal: 'Fog-race the narrow cut', wind: 7, fog: 1, curve: -0.2, par: 90 },
  { name: 'Gullspire Lane', goal: 'Relight wind-killed lanterns', wind: 11, fog: 0, curve: 0.26, par: 100 },
  { name: 'Oilwharf Ferry', goal: 'Ferry lamp oil to the far dock', wind: 6, fog: 0, curve: -0.14, par: 105 },
  { name: 'Deadstick Water', goal: 'Glide in on a silent engine', wind: 5, fog: 1, curve: 0.18, par: 95 },
  { name: 'Crosswind Harbour', goal: 'Hold the drift on approach', wind: 15, fog: 0, curve: -0.3, par: 100 },
  { name: 'Reefmark Drop', goal: 'Flare-drop the hidden reef', wind: 8, fog: 0, curve: 0.22, par: 110 },
  { name: 'Tower Ring Run', goal: 'Thread both lantern towers', wind: 10, fog: 1, curve: -0.24, par: 95 },
  { name: 'The Fog Bank Run', goal: 'Last chain as visibility dies', wind: 13, fog: 1, curve: 0.3, par: 90 },
];

export const REFITS = [
  { id: 'wide-lens', name: 'WIDE LENS', text: 'Lantern rings read 40% wider', cost: '−6 MIN', apply: (s) => { s.ringBonus += 0.4; } },
  { id: 'oil-tank', name: 'OIL TANK', text: '+45 lamp oil, heavier floats', cost: '−8 MIN', apply: (s) => { s.oil = Math.min(160, s.oil + 45); s.oilMax += 20; } },
  { id: 'light-floats', name: 'LIGHT FLOATS', text: 'Stall 8 kt slower, softer splash', cost: '−5 MIN', apply: (s) => { s.stallSpeed -= 8; } },
  { id: 'brass-prop', name: 'BRASS PROP', text: 'Throttle answers twice as fast', cost: '−7 MIN', apply: (s) => { s.throttleRate *= 1.8; } },
  { id: 'storm-glass', name: 'STORM GLASS', text: 'Fog banks show 200 m sooner', cost: '−4 MIN', apply: (s) => { s.fogWarning += 200; } },
  { id: 'patch-kit', name: 'PATCH KIT', text: 'Repair 35 hull on the dock', cost: '−9 MIN', apply: (s) => { s.damage = Math.max(0, s.damage - 35); } },
  { id: 'drift-vane', name: 'DRIFT VANE', text: 'Crosswind push halved', cost: '−6 MIN', apply: (s) => { s.driftFactor *= 0.5; } },
  { id: 'long-wick', name: 'LONG WICK', text: 'Lighting costs half the oil', cost: '−5 MIN', apply: (s) => { s.lightCost *= 0.5; } },
  { id: 'fuel-bladder', name: 'FUEL BLADDER', text: '+30 fuel under the wing', cost: '−8 MIN', apply: (s) => { s.fuel = Math.min(140, s.fuel + 30); } },
  { id: 'night-compass', name: 'NIGHT COMPASS', text: 'Heading holds in the fog', cost: '−4 MIN', apply: (s) => { s.compass = true; } },
  { id: 'reef-chart', name: 'REEF CHART', text: 'Reef and post strikes forgiven once', cost: '−6 MIN', apply: (s) => { s.forgive += 1; } },
  { id: 'dawn-bell', name: 'DAWN BELL', text: 'Night clock runs 20% slower', cost: '−7 MIN', apply: (s) => { s.clockRate *= 0.8; } },
];

export function refitTrio(channelIndex) {
  const a = REFITS[(channelIndex * 3) % REFITS.length];
  const b = REFITS[(channelIndex * 3 + 5) % REFITS.length];
  const c = REFITS[(channelIndex * 3 + 8) % REFITS.length];
  return [a, b, c];
}

export function channelGrade(score) {
  if (score >= 900) return 'S';
  if (score >= 760) return 'A';
  if (score >= 600) return 'B';
  if (score >= 420) return 'C';
  return 'D';
}
