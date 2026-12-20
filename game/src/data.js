// LANTERN LINE — the archipelago as data. Every number the README and the
// Flight Ledger quote is counted from these tables, never typed twice.

export const AIRFIELDS = [
  ['Kagerou Strip', 'volcano rim', 412], ['Mio Harbour', 'tidal flat', 6],
  ['Suzu Terrace', 'rice terraces', 188], ['Hoshi Point', 'lighthouse rock', 64],
  ['Ame Lagoon', 'mangrove channel', 3], ['Tsubaki Field', 'camellia grove', 97],
  ['Ryu Shoals', 'coral causeway', 11], ['Kiri Summit', 'cloud forest', 640],
  ['Nagi Bay', 'fishing harbour', 9], ['Hina Cliffs', 'white chalk', 231],
  ['Sora Atoll', 'sand ring', 4], ['Yoru Hollow', 'pine crater', 355],
  ['Umi Gate', 'stone torii shore', 18], ['Kaze Ridge', 'windmill crest', 502],
  ['Hotaru Marsh', 'firefly reeds', 22], ['Shio Works', 'salt pans', 7],
  ['Tsuki Dome', 'observatory hill', 718], ['Akari Home', 'festival town', 45],
].map(([name, terrain, elev], i) => ({ id: i, name, terrain, elev, code: name.split(' ').map(w => w[0]).join('') + (10 + i) }));

export const AIRCRAFT = [
  { name: 'Moth Mk.I', role: 'trainer', speed: 0.82, climb: 0.8, tank: 62, cargo: 2, glide: 1.25, paint: '#e8b34b' },
  { name: 'Kite Postal', role: 'mail runner', speed: 1.0, climb: 1.0, tank: 80, cargo: 3, glide: 1.0, paint: '#d95f43' },
  { name: 'Heron Float', role: 'lagoon hopper', speed: 0.92, climb: 0.9, tank: 96, cargo: 4, glide: 0.9, paint: '#4fa3a5' },
  { name: 'Swift Lantern', role: 'festival express', speed: 1.22, climb: 1.15, tank: 70, cargo: 3, glide: 0.85, paint: '#c94f7c' },
  { name: 'Ox Freighter', role: 'heavy lifter', speed: 0.88, climb: 0.72, tank: 140, cargo: 6, glide: 0.7, paint: '#7a8b4f' },
  { name: 'Comet Night', role: 'storm courier', speed: 1.35, climb: 1.3, tank: 88, cargo: 2, glide: 1.1, paint: '#5b6ee1' },
];

const REFIT_KINDS = [
  ['Long Tank', 'tank', 18], ['Feather Prop', 'glide', 0.12], ['Storm Shutters', 'storm', 0.3],
  ['Cargo Nets', 'cargo', 1], ['Hot Exhaust', 'climb', 0.1], ['Trim Tabs', 'speed', 0.05],
  ['Rain Goggles', 'storm', 0.2], ['Light Frame', 'glide', 0.08], ['Extra Radiator', 'heat', 0.35],
  ['Lantern Rack', 'cargo', 1], ['Turbo Wick', 'climb', 0.14], ['Waxed Canvas', 'speed', 0.04],
];
export const REFITS = REFIT_KINDS.flatMap(([name, stat, amt], i) => [
  { name, stat, amt, tier: 'I', cost: 40 + i * 15 },
  { name: name + ' II', stat, amt: amt * 1.8, tier: 'II', cost: 110 + i * 25 },
]); // 24 refits

export const FRONTS = [
  'First Squall', 'Rain Curtain', 'Crosswind Teeth', 'Hail Confetti', 'Fog Bank',
  'Thunderhead Anvil', 'Salt Gale', 'Downburst Alley', 'Icing Veil', 'Monsoon Wall',
  'Cyclone Skirt', 'The Long Dark',
].map((name, i) => ({ name, wind: 4 + i * 2.2, rain: Math.min(1, 0.25 + i * 0.07), cells: 2 + (i % 5) }));

export const CARGO = [
  'paper lanterns', 'festival drums', 'medicine chest', 'wedding kimono', 'fresh tuna',
  'firework shells', 'school books', 'tea crates', 'glass floats', 'seed rice',
  'violin case', 'birthday cake', 'lighthouse oil', 'silk bolts', 'hot spring eggs',
  'star charts', 'plum wine', 'kite frames', 'ink stones', 'persimmon boxes',
  'diving bells', 'clock gears', 'moth cocoons', 'coral specimens', 'rain gauges',
  'wedding rings', 'gramophone', 'bamboo flutes', 'indigo dye', 'moon cakes',
  'tide tables', 'signal flags', 'copper wire', 'pearl strings', 'snow globes', 'letter bundle',
]; // 36 cargo kinds

const SORTIE_TITLES = [
  'First Light Run', 'Harbour Hop', 'Terrace Post', 'Lighthouse Oil', 'Lagoon Letters',
  'Camellia Circuit', 'Causeway Crossing', 'Cloud Forest Climb', 'Fishing Fleet Mail',
  'Chalk Cliff Run', 'Atoll Relay', 'Crater Night', 'Torii Gate Pass', 'Windmill Ridge',
  'Firefly Marsh', 'Salt Pan Sprint', 'Observatory Stars', 'Festival Eve',
  'Squall Season Opener', 'Rain Curtain Run', 'Hail Confetti Dash', 'Fog Bank Blind',
  'Monsoon Wall', 'The Long Dark Home',
];
export const SORTIES = SORTIE_TITLES.map((title, i) => ({
  n: i + 1, title,
  from: AIRFIELDS[i % 18], to: AIRFIELDS[(i * 5 + 7) % 18],
  rings: 5 + (i % 6), distanceKm: 38 + i * 6, front: FRONTS[Math.min(11, (i / 2) | 0)],
  cargo: CARGO[i % 36], parFuel: Math.max(18, 58 - i), reward: 60 + i * 35,
})); // 24 sorties

export const FEATS = [
  'Dead-Stick Arrival', 'Thermal Surfer', 'Ring Perfect', 'Bingo Fuel', 'Storm Threader',
  'Greased Landing', 'Night Owl', 'Cargo Saint', 'Low Pass Legend', 'Glide Master',
  'Heat Dancer', 'Crosswind King', 'Fog Walker', 'Lantern Keeper', 'Island Hopper',
  'Fuel Miser', 'Full Throttle', 'Feather Touch', 'Squall Diver', 'Moon Chaser',
  'Ring Chain x5', 'No-Scratch Season', 'Heavy Hauler', 'Swift Post', 'Cliff Skimmer',
  'Rain Dancer', 'Star Navigator', 'Festival Hero', 'Home Before Dark', 'The Long Dark',
].map((name, i) => ({ name, points: 50 + i * 10 })); // 30 feats

export const MODES = [
  { id: 'campaign', name: 'Campaign — 24 Sorties', blurb: 'Fly the festival season island to island.' },
  { id: 'daily', name: 'Daily Lantern', blurb: 'One seeded route a day, same for every pilot.' },
  { id: 'storm', name: 'Storm Season', blurb: 'Endless fronts, rising wind, one tank of fuel.' },
  { id: 'free', name: 'Free Flight', blurb: 'No cargo, no clock — learn the thermals.' },
];

export const COUNTS = {
  airfields: AIRFIELDS.length, aircraft: AIRCRAFT.length, refits: REFITS.length,
  fronts: FRONTS.length, cargo: CARGO.length, sorties: SORTIES.length,
  feats: FEATS.length, modes: MODES.length,
  ringsTotal: SORTIES.reduce((a, s) => a + s.rings, 0),
  routeKm: SORTIES.reduce((a, s) => a + s.distanceKm, 0),
};
