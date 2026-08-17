-- Tirage au sort lié au score de connaissance des jeux éducatifs (Mythe ou
-- réalité, Devine le mot, Que ferais-tu ?, Le bon réflexe). L'app ne collecte
-- ni email ni téléphone (voir SupabaseAuthContext.tsx) : le lien entre une
-- gagnante et un lot physique passe donc par un code de retrait à présenter
-- en personne, jamais par un contact direct.
--
-- raffle_draws       : un tirage (lot, période, lieu de retrait). Lecture
--                      publique (aucune donnée sensible), écriture réservée
--                      à l'équipe (dashboard Supabase / service role).
-- raffle_entries     : nombre de chances par utilisatrice et par tirage.
--                      Écrite directement par le client (son propre score
--                      local, plafonné) — même niveau de confiance que
--                      article_reads déjà en place, proportionné à des lots
--                      communautaires non monétaires.
-- raffle_winners      : résultat d'un tirage. Écriture réservée à la edge
--                      function run-raffle-draw (service role) ; chaque
--                      utilisatrice ne peut lire que sa propre ligne, donc
--                      seule la gagnante voit son code de retrait.

create table if not exists public.raffle_draws (
  id uuid primary key default gen_random_uuid(),
  label_fr text not null,
  label_wo text,
  prize_fr text not null,
  prize_wo text,
  redemption_location_fr text,
  redemption_location_wo text,
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  drawn_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.raffle_draws enable row level security;

create policy "anyone_can_read_draws"
  on public.raffle_draws
  for select
  to authenticated
  using (true);

create table if not exists public.raffle_entries (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.raffle_draws (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  entries integer not null check (entries > 0 and entries <= 500),
  updated_at timestamptz not null default now(),
  unique (draw_id, user_id)
);

alter table public.raffle_entries enable row level security;

create policy "user_can_read_own_entries"
  on public.raffle_entries
  for select
  to authenticated
  using (user_id = auth.uid());

create policy "user_can_upsert_own_entries"
  on public.raffle_entries
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "user_can_update_own_entries"
  on public.raffle_entries
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create table if not exists public.raffle_winners (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null unique references public.raffle_draws (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  redemption_code text not null unique,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.raffle_winners enable row level security;

-- Pas de policy insert/update pour les rôles clients : seule la edge
-- function run-raffle-draw (service_role, qui contourne RLS) peut écrire ici.
create policy "winner_can_read_own_result"
  on public.raffle_winners
  for select
  to authenticated
  using (user_id = auth.uid());

-- Pas de tirage inséré ici : la première ouverture (lot, lieu de retrait,
-- dates) est une décision d'équipe, pas une valeur à inventer dans ce
-- fichier. Exemple pour en créer un depuis le SQL Editor du dashboard :
--
-- insert into public.raffle_draws
--   (label_fr, label_wo, prize_fr, prize_wo, redemption_location_fr, opens_at, closes_at)
-- values (
--   'Tirage de septembre', 'Bant bu suwe',
--   'Kit hygiène menstruelle', 'Kit hygiène',
--   'Centre de santé Roi Baudouin, Guédiawaye',
--   now(), now() + interval '30 days'
-- );
--
-- Puis, une fois clos, exécuter le tirage :
-- curl -X POST "$SUPABASE_URL/functions/v1/run-raffle-draw" \
--   -H "x-raffle-admin-key: $RAFFLE_ADMIN_KEY" \
--   -H "Content-Type: application/json" \
--   -d '{"draw_id": "<id du tirage>"}'
