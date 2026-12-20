-- Pre-event promos: teaser photo/video before the scheduled date (Events page only).

alter table public.events drop constraint if exists events_kind_check;

alter table public.events
  add constraint events_kind_check
  check (kind in ('featured', 'upcoming', 'preview'));