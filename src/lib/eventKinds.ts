export type EventKind = 'featured' | 'upcoming' | 'preview'

export function eventKindSavedMessage(kind: EventKind) {
  if (kind === 'featured') return 'Featured event saved. It also appears on the homepage.'
  if (kind === 'preview') {
    return 'Pre-event promo saved. It appears at the top of the Events page (video or photo — even before the full event listing).'
  }
  return 'Upcoming event saved.'
}