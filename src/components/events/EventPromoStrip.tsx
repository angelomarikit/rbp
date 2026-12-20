import { Link } from 'react-router-dom'
import type { EventCard } from '../../data/events.ts'
import { asset } from '../../lib/assets.ts'
import { OrangeLink } from '../ui/Buttons.tsx'
import { IconCalendarLight, IconPin } from '../ui/Icons.tsx'
import { EventCoverMedia } from './EventCoverMedia.tsx'

type Props = {
  items: EventCard[]
}

function coverSrc(image: string) {
  return image.startsWith('/') || image.startsWith('http') ? image : asset(image)
}

export function EventPromoStrip({ items }: Props) {
  if (!items.length) return null

  return (
    <section className="border-b border-rbp-border/60 px-6 py-14 sm:px-8 lg:px-12 lg:py-20" aria-label="Pre-event promos">
      <div className="mx-auto max-w-6xl space-y-10">
        {items.map((ev) => (
          <article
            key={ev.slug}
            className="overflow-hidden rounded-rbp border border-rbp-border bg-[#0a0a0a] md:grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
          >
            {ev.image ? (
              <EventCoverMedia
                pathOrUrl={coverSrc(ev.image)}
                alt=""
                controls
                className="min-h-[220px] w-full object-cover md:min-h-[320px]"
              />
            ) : (
              <div className="flex min-h-[220px] items-center justify-center bg-[#111] text-sm text-white/40 md:min-h-[320px]">
                Add a cover photo or video in admin
              </div>
            )}
            <div className="flex flex-col justify-center px-6 py-8 text-left sm:px-8">
              <p className="font-secondary text-[11px] font-semibold uppercase tracking-[0.22em] text-rbp-accent">
                Save the date
              </p>
              <h2 className="mt-3 font-display text-[1.75rem] leading-tight text-white sm:text-[2rem]">{ev.title}</h2>
              {(ev.date || ev.location) && (
                <div className="mt-4 space-y-2 text-[14px] text-white/75">
                  {ev.date ? (
                    <p className="flex items-center gap-2">
                      <IconCalendarLight size={16} /> {ev.date}
                    </p>
                  ) : null}
                  {ev.location ? (
                    <p className="flex items-center gap-2">
                      <IconPin size={16} /> {ev.location}
                    </p>
                  ) : null}
                </div>
              )}
              {ev.summary ? (
                <p className="font-secondary mt-5 text-[15px] leading-relaxed text-white/70">{ev.summary}</p>
              ) : null}
              <div className="mt-6 flex flex-wrap gap-4">
                {ev.body.length > 0 ? (
                  <OrangeLink to={`/events/${ev.slug}`} className="font-semibold">
                    Learn more →
                  </OrangeLink>
                ) : (
                  <Link to="/book" className="text-[14px] font-semibold text-rbp-accent hover:text-white">
                    Book an appointment →
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}