-- =============================================================================
-- Orbe · Foto de perfil
--
-- profiles.avatar: la foto ya recortada (256 × 256, JPEG, unos 15 KB) como
-- «data:image/jpeg;base64,…». Solo se admite ese formato: nunca una dirección
-- de internet ni otro tipo de archivo. La protege la misma RLS que el resto del
-- perfil: cada persona solo ve la suya.
--
-- La app funciona sin esta columna (la foto se queda en el dispositivo) y la
-- sube sola cuando existe.
--
-- Requiere 20261123000000_orbe_schema.sql. Idempotente.
-- =============================================================================

begin;

alter table public.profiles add column if not exists avatar text;

alter table public.profiles drop constraint if exists profiles_avatar_check;
alter table public.profiles
  add constraint profiles_avatar_check check (
    avatar is null
    or (char_length(avatar) <= 100000 and avatar ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$')
  );

comment on column public.profiles.avatar is 'Foto de perfil: JPEG de 256 px en base64 (data URL), o null.';

commit;
