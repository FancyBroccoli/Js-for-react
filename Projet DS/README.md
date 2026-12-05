# Bornes de recharge – Tunisie

Application React (Vite) pour localiser les bornes de recharge de véhicules électriques en Tunisie
et consulter leur disponibilité. Responsive : carte + liste côte à côte sur ordinateur, onglets
Carte / Liste sur mobile.

## Lancer

Node 20.19+ (testé avec **Node 24**).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # version de production dans dist/
```

## Fonctionnalités et modules

| Module | Ce qu'il fait | Fichiers |
|---|---|---|
| **Cartographique** | Carte interactive de la Tunisie (OpenStreetMap / Leaflet), marqueurs verts / orange / rouges selon la disponibilité, popup, « Autour de moi » | `components/MapView.jsx` |
| **Bornes** | Liste des bornes, détail par prise, **fiche technique** (puissance max / totale, type de charge AC/DC, prises libres, coordonnées GPS), lien « Itinéraire » | `components/StationList.jsx`, `StationCard.jsx`, `StationDetail.jsx` |
| **Recherche** | Recherche par nom ou ville (sans tenir compte des accents) ; filtres par disponibilité et type de prise | `components/Filters.jsx`, filtrage dans `App.jsx` |
| **Statistiques** | Indicateurs du réseau calculés avec `reduce()` : nombre de stations / prises / villes, taux de disponibilité, puissance installée et moyenne, répartition par état, type de prise, puissance et ville | `services/statistics.js`, `components/Statistics.jsx` |

Actualisation automatique des disponibilités toutes les 30 s.

## ⚠️ Données : démo

- `src/data/stations.js` : 5 bornes réelles issues d'OpenStreetMap (c'est tout ce qui est référencé
  pour la Tunisie) + 30 stations d'**exemple** aux positions approximatives (marquées « démo »).
- `src/services/availability.js` : la disponibilité est **simulée**. Aucune source publique gratuite
  ne fournit l'état en temps réel des bornes tunisiennes.

## Brancher de vraies données

Tout passe par `src/services/stationsService.js` (`fetchStations`) : remplacez-le par un `fetch`
vers votre API ou celle d'un opérateur, en renvoyant des objets au format décrit en tête de
`src/data/stations.js`. Si l'API fournit l'état en temps réel, mettez-le à la place de
`applyAvailability` (champs attendus : `connectors[].available`, `status`).

Pistes : [Open Charge Map](https://openchargemap.org/site/develop/api) (clé API gratuite),
ou un accord de données avec les opérateurs.
