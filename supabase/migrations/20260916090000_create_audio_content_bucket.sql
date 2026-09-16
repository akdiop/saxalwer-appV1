-- Bibliothèque audio éducative (écran "Audio", data/audioContent.ts).
-- Les fichiers sont générés hors-ligne par scripts/generate-audio.js (voix IA
-- ElevenLabs) puis uploadés ici par ce même script avec la clé service_role.
-- Contenu non sensible et non personnel (mêmes textes pour tout le monde) :
-- bucket public en lecture, écriture réservée au service_role (aucune policy
-- insert/update/delete pour anon/authenticated, comme raffle_winners).

insert into storage.buckets (id, name, public)
values ('audio-content', 'audio-content', true)
on conflict (id) do nothing;

create policy "anyone_can_read_audio_content"
  on storage.objects
  for select
  to public
  using (bucket_id = 'audio-content');
