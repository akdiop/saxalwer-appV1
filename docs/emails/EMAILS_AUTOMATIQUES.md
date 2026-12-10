# E-mails automatiques SaxalWér

État au 10 décembre 2026. Tous les e-mails envoyés par les fonctions Supabase utilisent
la même mise en page à la charte (`supabase/functions/_shared/emailLayout.ts` : logo,
vert `#1A3C34`, cacao `#4A2F27`, beige `#F7F0DE`, cuivre `#B5622A`), une version texte,
l'expéditeur `SaxalWér <contact@saxalwer.com>` et des objets au format `… | SaxalWér`.

| Formulaire du site (table) | Accusé de réception | Notification interne | Brevo |
|---|---|---|---|
| Contact (`contact_messages`) | Oui (Resend) | Oui, immédiate | Non (pas de consentement marketing) |
| Newsletter (`newsletter_subscriptions`) | Non : bienvenue envoyée par Brevo | Non : dans le récapitulatif hebdomadaire | Liste « SaxalWér - Newsletter » (5), via `brevo-sync` |
| Participation aux tests (`participation_requests`) | Oui (Resend) | Oui, immédiate | Liste « Futures testeuses » (6) si consentement, via `brevo-sync` (email ou numéro +221) |
| Partenariat (`partner_requests`) | Oui (Resend) | Oui, immédiate | Non |
| Annuaire des professionnel·les (`health_professionals`) | Oui (Resend) | Oui, immédiate | Non |

## Fonctions

- `notify-new-entry` : accusés de réception et notifications internes (bouton « Voir dans
  Supabase »). Ignore la newsletter.
- `brevo-sync` : ajoute la ligne insérée à la bonne liste Brevo. Ne reçoit que l'identifiant
  et relit la donnée avec la clé service_role.
- `daily-recap` (nom historique) : récapitulatif **hebdomadaire**, chaque lundi à 8 h (tâche
  pg_cron `weekly-recap`), envoyé à contact@saxalwer.com seulement s'il y a du nouveau.
- `brevo-import` : import ponctuel du 10/12/2026 (4 emails newsletter, 2 testeuses par
  numéro), neutralisé (répond 410).

## Brevo

- Automatisations : « Newsletter / Message de bienvenue » (modèle 2) et « Testeuses / Message
  de bienvenue » (modèle 4) partent à l'ajout dans la liste. « Lancement officiel tests »
  (modèle 7) ne se déclenche plus qu'à la main.
- Clé API limitée à « contact : Tous » ; blocage des IP inconnues désactivé pour les clés API.

Le déploiement et les déclencheurs sont décrits dans
`supabase/migrations_pending/20261210130000_brevo_sync_recap_annuaire.sql`.
