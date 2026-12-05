// Format d'une station :
// { id, name, operator, city, lat, lon, source, connectors: [{ type, power (kW), count }] }
//
// source === 'osm'  → position réelle issue d'OpenStreetMap (© contributeurs OSM, ODbL),
//                     export Overpass du 27/11/2026. Les connecteurs sont estimés
//                     (OSM ne les renseigne pas pour ces bornes).
// source === 'demo' → station d'EXEMPLE, position approximative (centre-ville),
//                     uniquement pour illustrer l'application. À remplacer.
//
// OpenStreetMap ne référence que très peu de bornes tunisiennes : branchez une vraie
// source de données dès que possible (voir README).

const c = (type, power, count) => ({ type, power, count })
const demo = (n, name, city, lat, lon, connectors) => ({
  id: `demo-${String(n).padStart(2, '0')}`,
  name,
  operator: null,
  city,
  lat,
  lon,
  source: 'demo',
  connectors,
})

export const STATIONS = [
  // --- OpenStreetMap -------------------------------------------------------
  {
    id: 'osm-n4510850190',
    name: 'Borne de recharge',
    operator: null,
    city: 'Tunis',
    lat: 36.7807266,
    lon: 10.1937043,
    source: 'osm',
    connectors: [c('Type 2', 22, 1)],
  },
  {
    id: 'osm-n12449852375',
    name: 'Total Kortoba',
    operator: 'TotalEnergies',
    city: 'Sfax',
    lat: 34.8391928,
    lon: 10.7647117,
    source: 'osm',
    connectors: [c('Type 2', 22, 2), c('CCS', 50, 1)],
  },
  {
    id: 'osm-n14115356211',
    name: 'Borne Kia Monastir',
    operator: null,
    city: 'Monastir',
    lat: 35.7451197,
    lon: 10.8230832,
    source: 'osm',
    connectors: [c('Type 2', 22, 2)],
  },
  {
    id: 'osm-n14115363187',
    name: 'Marina Monastir',
    operator: null,
    city: 'Monastir',
    lat: 35.7812856,
    lon: 10.8328179,
    source: 'osm',
    connectors: [c('Type 2', 22, 2)],
  },
  {
    id: 'osm-w1159157858',
    name: 'Shell Sidi Hassine',
    operator: 'Shell',
    city: 'Tunis',
    lat: 36.7643006,
    lon: 10.1192249,
    source: 'osm',
    connectors: [c('Type 2', 22, 1), c('CCS', 50, 1)],
  },

  // --- Exemples (démo) -----------------------------------------------------
  demo(1, 'Tunis – Centre-ville', 'Tunis', 36.7998, 10.18, [c('Type 2', 22, 2), c('CCS', 50, 1)]),
  demo(2, 'Berges du Lac', 'Tunis', 36.833, 10.229, [c('Type 2', 22, 4), c('CCS', 120, 2)]),
  demo(3, 'La Marsa – Corniche', 'La Marsa', 36.878, 10.325, [c('Type 2', 22, 2), c('CHAdeMO', 50, 1)]),
  demo(4, 'Aéroport Tunis-Carthage', 'Tunis', 36.851, 10.227, [c('Type 2', 22, 4), c('CCS', 60, 2)]),
  demo(5, 'Ennasr – Ariana', 'Ariana', 36.865, 10.193, [c('Type 2', 22, 2)]),
  demo(6, 'Ben Arous – Zone industrielle', 'Ben Arous', 36.753, 10.231, [c('Type 2', 22, 2), c('CCS', 50, 2)]),
  demo(7, 'Bizerte – Centre', 'Bizerte', 37.2744, 9.8739, [c('Type 2', 22, 2), c('CCS', 50, 1)]),
  demo(8, 'Tabarka – Port', 'Tabarka', 36.9544, 8.758, [c('Type 2', 22, 2)]),
  demo(9, 'Nabeul – Centre', 'Nabeul', 36.4513, 10.7357, [c('Type 2', 22, 2), c('CCS', 50, 1)]),
  demo(10, 'Hammamet – Yasmine', 'Hammamet', 36.37, 10.55, [c('Type 2', 22, 4), c('CCS', 50, 2)]),
  demo(11, 'Zaghouan – Centre', 'Zaghouan', 36.4029, 10.1429, [c('Type 2', 22, 2)]),
  demo(12, 'Sousse – Centre', 'Sousse', 35.8256, 10.636, [c('Type 2', 22, 3), c('CCS', 50, 1)]),
  demo(13, 'Port El Kantaoui', 'Sousse', 35.892, 10.595, [c('Type 2', 22, 4), c('CHAdeMO', 50, 1)]),
  demo(14, 'Monastir – Aéroport', 'Monastir', 35.758, 10.754, [c('Type 2', 22, 2), c('CCS', 60, 2)]),
  demo(15, 'Mahdia – Centre', 'Mahdia', 35.5047, 11.0622, [c('Type 2', 22, 2)]),
  demo(16, 'Sfax – Centre', 'Sfax', 34.7406, 10.7603, [c('Type 2', 22, 3), c('CCS', 50, 2)]),
  demo(17, 'Sfax – Route de Gabès', 'Sfax', 34.71, 10.73, [c('CCS', 120, 2), c('Type 2', 22, 2)]),
  demo(18, 'Kairouan – Centre', 'Kairouan', 35.6781, 10.0963, [c('Type 2', 22, 2), c('CCS', 50, 1)]),
  demo(19, 'Sidi Bouzid – Centre', 'Sidi Bouzid', 35.0382, 9.4849, [c('Type 2', 22, 2)]),
  demo(20, 'Gabès – Centre', 'Gabès', 33.8815, 10.0982, [c('Type 2', 22, 2), c('CCS', 50, 1)]),
  demo(21, 'Médenine – Centre', 'Médenine', 33.3549, 10.5055, [c('Type 2', 22, 2)]),
  demo(22, 'Djerba – Houmt Souk', 'Djerba', 33.875, 10.857, [c('Type 2', 22, 3), c('CCS', 50, 1)]),
  demo(23, 'Djerba – Aéroport', 'Djerba', 33.875, 10.7755, [c('Type 2', 22, 2), c('CCS', 60, 2)]),
  demo(24, 'Tataouine – Centre', 'Tataouine', 32.9297, 10.4518, [c('Type 2', 22, 2)]),
  demo(25, 'Gafsa – Centre', 'Gafsa', 34.425, 8.7842, [c('Type 2', 22, 2), c('CCS', 50, 1)]),
  demo(26, 'Tozeur – Centre', 'Tozeur', 33.9197, 8.1335, [c('Type 2', 22, 2), c('CHAdeMO', 50, 1)]),
  demo(27, 'Kasserine – Centre', 'Kasserine', 35.1676, 8.8365, [c('Type 2', 22, 2)]),
  demo(28, 'Le Kef – Centre', 'Le Kef', 36.1742, 8.7049, [c('Type 2', 22, 2)]),
  demo(29, 'Béja – Centre', 'Béja', 36.7256, 9.1817, [c('Type 2', 22, 2), c('CCS', 50, 1)]),
  demo(30, 'Jendouba – Centre', 'Jendouba', 36.5011, 8.7802, [c('Type 2', 22, 2)]),
]
