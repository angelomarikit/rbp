/** Default quotes (migration 011 seeds the same text). Used when Supabase is off locally. */
export const EVENT_TESTIMONIAL_FALLBACKS = [
  {
    quote: 'Super professional and clean process. The piercing healed really well!',
    name: 'Bianca T.',
  },
  {
    quote: "The best piercing experience I've had. Highly recommended for quality and safety.",
    name: 'Mark R.',
  },
  {
    quote: 'Amazing service and wide selection of jewelry. Will definitely come back!',
    name: 'Camille S.',
  },
] as const

export type EventTestimonialView = {
  id?: string
  name: string
  quote: string
  image: string
  rating?: number
}