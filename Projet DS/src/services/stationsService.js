import { STATIONS } from '../data/stations.js'

/**
 * Point d'entrée unique pour récupérer les bornes.
 * Aujourd'hui : données locales. Demain : remplacez par un `fetch` vers votre API
 * (Open Charge Map, API d'opérateur, backend maison…) en gardant le même format
 * d'objet — voir src/data/stations.js.
 */
export async function fetchStations() {
  return STATIONS
}
