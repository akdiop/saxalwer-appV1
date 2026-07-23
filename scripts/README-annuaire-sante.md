# Annuaire des structures de santé — pipeline de données

Objectif : bâtir un annuaire **complet et fiable** des structures de santé du
Sénégal pour la carte de l'app, à partir de sources **officielles** plutôt que
d'un scraping fragile.

## Sources

| Source | Contenu | Coordonnées GPS ? |
|---|---|---|
| Répertoire des structures de santé **privées** (MSAS) — PDF fourni | ~2 100 structures (pharmacies, cliniques, cabinets, postes, labos) | ❌ non (adresse texte) |
| Tableau de l'**Ordre national des médecins** — PDF fourni / ordremedecins.sn | Médecins individuels + spécialité | ❌ non |
| `data/healthcenters.ts` (existant) | 53 centres Sénégal (surtout publics) + 18 régionaux | ✅ oui (lat/lng) |
| OpenStreetMap (Overpass) | Établissements de santé cartographiés | ✅ oui |

`annuaire-senegal.com` et `ordremedecins.sn` **bloquent le scraping (403)** ;
on part donc des PDF officiels + d'OSM pour le géocodage.

## Ce qui est déjà dans le repo

- `scripts/extract-pdf-structures.py` — PDF officiel → texte brut (résout les
  polices CID).
- `scripts/parse-senegal-structures.js` — texte → JSON structuré.
- `data/senegal-structures-prives.json` — **extraction BRUTE** des ~2 100
  structures privées (région, département, nom, type, catégorie, adresse).
  ⚠️ Non validée, **sans coordonnées** — ne PAS injecter telle quelle dans la
  carte.
- `scripts/triangulate-centers.js` — croise notre base avec OpenStreetMap (qui,
  lui, porte des coordonnées) et génère des entrées `HealthCenter` prêtes à
  coller pour les établissements réels manquants.
- `data/senegal-structures-prives-ssr.json` — **sous-ensemble SSR** du
  répertoire (1 863 structures : cliniques, cabinets, postes/centres, labos,
  pharmacies ; hors dépôts et cabinets dentaires), type mappé sur `HealthCenter`
  + services par défaut À VALIDER, `lat/lng` à géocoder.
- `scripts/build-directory.js` — **étape 1 du géocodage** : apparie le
  sous-ensemble SSR à OpenStreetMap par **token distinctif** (match sûr
  uniquement — pas de sous-chaîne générique), ajoute les établissements OSM
  manquants (hors dentaire/spécialités non-SSR), nettoie noms/adresses
  (mojibake, préfixes de localité), corrige les services par défaut, dédoublonne
  vs notre base, et écrit `data/healthcenters-additions.ts` (géocodés OSM,
  prêts à valider) + `data/ssr-a-geocoder.json` (le gros du volume, sans match).
- `scripts/geocode-addresses.js` — **étape 2 du géocodage** : géocode par
  ADRESSE le reste via Nominatim (1 req/s, cache), écrit
  `data/healthcenters-geocoded.ts`. C'est le vrai levier de volume.
  ⚠️ Les deux scripts se lancent depuis un réseau libre (le sandbox bloque OSM).

> ⚠️ Correctif important : une première version appariait par sous-chaîne et
> collait toutes les « Pharmacie … » au même point OSM (817 doublons de
> coordonnées). Le matching exige désormais un token distinctif commun.

## Triangulation constatée

Le répertoire privé recoupe **~0,3 %** de notre base (6 / 2106) : nos centres
sont surtout **publics**, le répertoire est **privé** → les deux sont
**complémentaires**. Fusionnés + géocodés, ils donnent un annuaire national
bien plus complet.

## Étapes restantes avant intégration à la carte (À FAIRE)

1. **Nettoyage** du JSON brut (préfixes de département résiduels, catégories).
2. **Géocodage** des adresses → lat/lng. Options :
   - croiser par nom/proximité avec OSM (`triangulate-centers.js`) ;
   - géocodeur (Nominatim/Google Geocoding) sur les adresses — à lancer depuis
     un réseau libre, avec quota et cache.
3. **Filtrage SSR** : prioriser cliniques, cabinets, postes/centres de santé,
   maternités, labos, pharmacies (accès contraception) — écarter le hors-sujet.
4. **Validation clinique/éditoriale** de chaque entrée avant production
   (nom exact, services réellement offerts).
5. Import dans `data/healthcenters.ts` au format `HealthCenter`.

## Licences / attribution

- Données OSM : **© OpenStreetMap contributors** (ODbL) — attribution requise.
- Données MSAS / Ordre des médecins : sources publiques officielles ; vérifier
  les conditions de réutilisation avant diffusion.
- Le tableau de l'Ordre liste des **personnes** : ne pas republier de données
  individuelles nominatives sans base légale/consentement.
