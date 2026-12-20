import { useEffect, useState } from 'react'
import { EventCoverMedia } from '../../components/events/EventCoverMedia.tsx'
import { EVENT_TESTIMONIAL_FALLBACKS } from '../../lib/eventTestimonials.ts'
import { eventKindSavedMessage, type EventKind } from '../../lib/eventKinds.ts'
import { supabase } from '../../lib/supabase.ts'
import { Card, MediaField, Notice, PrimaryButton, QuietButton, TextArea, TextField } from './ui.tsx'

type EventRow = {
  id?: string
  title: string
  summary: string
  body: string
  image_path: string
  event_date: string
  location: string
  kind: EventKind
  published: boolean
}

type Testimonial = { id: string; customer_name: string; quote: string; rating: number; image_path: string | null; published: boolean }
type Shot = { id: string; storage_path: string; placement: string }

const blank: EventRow = { title: '', summary: '', body: '', image_path: '', event_date: '', location: '', kind: 'upcoming', published: true }

export function EventsAdmin() {
  const [hero, setHero] = useState('')
  const [events, setEvents] = useState<EventRow[]>([])
  const [draft, setDraft] = useState<EventRow>(blank)
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [quote, setQuote] = useState({ customer_name: '', quote: '', image_path: '', rating: '5' })
  const [shots, setShots] = useState<Shot[]>([])
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)

  const load = async () => {
    if (!supabase) return
    const [heroRow, eventRows, testimonyRows, shotRows] = await Promise.all([
      supabase.from('content_sections').select('media_path').eq('page', 'events').eq('section_key', 'hero').maybeSingle(),
      supabase.from('events').select('id, title, summary, body, image_path, event_date, location, kind, published').order('sort_order'),
      supabase.from('testimonials').select('id, customer_name, quote, rating, image_path, published').order('sort_order'),
      supabase.from('showcase_items').select('id, storage_path, placement').in('placement', ['events', 'both']).order('sort_order'),
    ])
    const failure = heroRow.error || eventRows.error || testimonyRows.error || shotRows.error
    if (failure) {
      setError(failure.message)
      return
    }
    setHero(heroRow.data?.media_path ?? '')
    setEvents((eventRows.data ?? []).map((row) => ({
      ...row,
      summary: row.summary ?? '',
      image_path: row.image_path ?? '',
      event_date: row.event_date ?? '',
      location: row.location ?? '',
      body: Array.isArray(row.body) ? (row.body as string[]).join('\n\n') : '',
      kind: row.kind as EventKind,
    })))
    setTestimonials((testimonyRows.data ?? []) as Testimonial[])
    setShots((shotRows.data ?? []) as Shot[])
  }

  useEffect(() => { void load() }, [])

  const saveHero = async (path: string) => {
    setHero(path)
    setOk(null)
    const { error: saveError } = await supabase!.from('content_sections').upsert(
      { page: 'events', section_key: 'hero', media_path: path, title: 'Client Showcase', subtitle: 'Events &', visible: true, sort_order: 1 },
      { onConflict: 'page,section_key' },
    )
    if (saveError) setError(saveError.message)
    else setOk('Events background saved.')
  }

  const saveEvent = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!supabase || !draft.title.trim()) return
    setError(null)
    setOk(null)
    const payload = {
      title: draft.title.trim(),
      summary: draft.summary,
      body: draft.body.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean),
      image_path: draft.image_path || null,
      event_date: draft.event_date,
      location: draft.location,
      kind: draft.kind,
      published: draft.published,
    }
    const result = draft.id
      ? await supabase.from('events').update(payload).eq('id', draft.id)
      : await supabase.from('events').insert(payload)
    if (result.error) setError(result.error.message)
    else {
      setDraft(blank)
      setOk(eventKindSavedMessage(draft.kind))
      await load()
    }
  }

  const addDefaultQuotes = async () => {
    if (!supabase) return
    setError(null)
    setOk(null)
    const rows = EVENT_TESTIMONIAL_FALLBACKS.map((item, index) => ({
      customer_name: item.name,
      quote: item.quote,
      rating: 5,
      published: true,
      sort_order: index + 1,
    }))
    const { error: insertError } = await supabase.from('testimonials').insert(rows)
    if (insertError) setError(insertError.message)
    else {
      setOk('Default quotes added. You can delete any of them below.')
      await load()
    }
  }

  const removeTestimonial = async (item: Testimonial) => {
    if (!supabase) return
    const preview = item.quote.length > 80 ? `${item.quote.slice(0, 80)}…` : item.quote
    if (!window.confirm(`Delete this feedback?\n\n"${preview}"\n— ${item.customer_name}\n\nThis cannot be undone.`)) return
    setOk(null)
    const { error: deleteError } = await supabase.from('testimonials').delete().eq('id', item.id)
    if (deleteError) setError(deleteError.message)
    else {
      setError(null)
      setOk('Quote deleted.')
      await load()
    }
  }

  const saveQuote = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!supabase || !quote.customer_name || !quote.quote) return
    setError(null)
    setOk(null)
    const { error: insertError } = await supabase.from('testimonials').insert({
      customer_name: quote.customer_name,
      quote: quote.quote,
      rating: Number(quote.rating) || 5,
      image_path: quote.image_path || null,
      published: true,
      sort_order: testimonials.length + 1,
    })
    if (insertError) setError(insertError.message)
    else {
      setError(null)
      setOk('Quote saved.')
      setQuote({ customer_name: '', quote: '', image_path: '', rating: '5' })
      await load()
    }
  }

  const featured = events.filter((event) => event.kind === 'featured')
  const upcoming = events.filter((event) => event.kind === 'upcoming')
  const previews = events.filter((event) => event.kind === 'preview')

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-white">Events</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#9a9a9a]">Featured events also show on the homepage. Upcoming events open their own page when a customer taps them.</p>
      </div>
      <nav className="flex flex-wrap gap-2">
        {[
          ['list', '1. Events'],
          ['editor', '2. Write one'],
          ['backdrop', '3. Page photo'],
          ['quotes', '4. What clients say'],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full border border-[#333] bg-[#161616] px-3 py-1.5 text-sm hover:border-[#FF7900]">{label}</a>
        ))}
      </nav>
      <Notice error={error} ok={ok} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div id="list" className="scroll-mt-4 space-y-5">
          <EventGroup
            title="Pre-event promos"
            hint="Photo or video teasers before the date. Shown at the top of the Events page — not on the homepage."
            rows={previews}
            onEdit={setDraft}
            onRemove={async (id) => { await supabase?.from('events').delete().eq('id', id); await load() }}
          />
          <EventGroup title="On the homepage" hint="These are the featured events." rows={featured} onEdit={setDraft} onRemove={async (id) => { await supabase?.from('events').delete().eq('id', id); await load() }} />
          <EventGroup title="Coming up" hint="Each card opens a detail page." rows={upcoming} onEdit={setDraft} onRemove={async (id) => { await supabase?.from('events').delete().eq('id', id); await load() }} />
          <Card id="quotes" className="scroll-mt-4 space-y-4">
            <div>
              <h2 className="text-base font-semibold">What Our Clients Say</h2>
              <p className="mt-1 text-sm text-[#9a9a9a]">These appear on the Events page. Delete removes them from the public site.</p>
            </div>
            {testimonials.length === 0 && (
              <div className="space-y-3 rounded-xl border border-dashed border-[#444] px-4 py-6">
                <p className="text-sm text-[#9a9a9a]">
                  No quotes saved yet. The three default lines from the site are listed below — add them to the database so you can delete one at a time, or type new quotes in the form.
                </p>
                <ul className="space-y-2 text-sm text-[#b5b5b5]">
                  {EVENT_TESTIMONIAL_FALLBACKS.map((item) => (
                    <li key={item.name}>
                      <span className="text-white">{item.name}</span> — &ldquo;{item.quote}&rdquo;
                    </li>
                  ))}
                </ul>
                <PrimaryButton type="button" onClick={() => void addDefaultQuotes()}>
                  Add these three quotes
                </PrimaryButton>
              </div>
            )}
            <ul className="divide-y divide-[#2a2a2a] rounded-xl border border-[#2a2a2a] bg-[#101010]">
              {testimonials.map((item, index) => (
                <li key={item.id} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#ffb067]">
                        Feedback {index + 1} · {item.customer_name}
                      </p>
                      <p className="mt-2 text-[15px] leading-relaxed text-white">&ldquo;{item.quote}&rdquo;</p>
                      <p className="mt-2 text-xs text-[#8d8d8d]">
                        {item.rating} star{item.rating === 1 ? '' : 's'}
                        {item.image_path ? ' · Photo attached' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="shrink-0 rounded-lg border border-[#5a3020] bg-[#1a1008] px-3 py-1.5 text-xs font-semibold text-[#ffb089] hover:border-[#FF7900] hover:text-white"
                      onClick={() => void removeTestimonial(item)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <form className="space-y-3 rounded-xl border border-dashed border-[#444] p-3" onSubmit={saveQuote}>
              <p className="text-sm font-medium">Add a quote</p>
              <TextField label="Customer name" value={quote.customer_name} onChange={(event) => setQuote({ ...quote, customer_name: event.target.value })} />
              <TextArea label="What they said" value={quote.quote} onChange={(event) => setQuote({ ...quote, quote: event.target.value })} />
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" className={`rounded-full border px-2 py-1 text-xs ${Number(quote.rating) === star ? 'border-[#FF7900] bg-[#2a1608]' : 'border-[#333]'}`} onClick={() => setQuote({ ...quote, rating: String(star) })}>{star} star{star > 1 ? 's' : ''}</button>
                ))}
              </div>
              <MediaField label="Their photo" hint="Square, about 800×800. Optional." folder="testimonials" accept="image/jpeg,image/png,image/webp" value={quote.image_path} onChange={(path) => setQuote({ ...quote, image_path: path })} />
              <PrimaryButton type="submit">Add quote</PrimaryButton>
            </form>
          </Card>
        </div>
        <div className="space-y-5 lg:sticky lg:top-4">
          <Card id="editor" className="scroll-mt-4 space-y-3">
            <h2 className="text-base font-semibold">{draft.id ? 'Edit this event' : 'New event'}</h2>
            <form className="space-y-3" onSubmit={saveEvent}>
              <TextField label="Title" hint="Example: Philippine Tattoo Expo 2025" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
              <TextField label="Date" hint="Example: May 16–18, 2025" value={draft.event_date} onChange={(event) => setDraft({ ...draft, event_date: event.target.value })} />
              <TextField label="Place" value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} />
              <div className="grid gap-2 sm:grid-cols-3">
                <button type="button" onClick={() => setDraft({ ...draft, kind: 'preview' })} className={`rounded-xl border px-3 py-2 text-left text-sm ${draft.kind === 'preview' ? 'border-[#FF7900] bg-[#2a1608]' : 'border-[#333]'}`}>
                  <span className="block font-medium">Pre-event promo</span>
                  <span className="text-xs text-[#9a9a9a]">Teaser before the date</span>
                </button>
                <button type="button" onClick={() => setDraft({ ...draft, kind: 'featured' })} className={`rounded-xl border px-3 py-2 text-left text-sm ${draft.kind === 'featured' ? 'border-[#FF7900] bg-[#2a1608]' : 'border-[#333]'}`}>
                  <span className="block font-medium">Featured</span>
                  <span className="text-xs text-[#9a9a9a]">Homepage too</span>
                </button>
                <button type="button" onClick={() => setDraft({ ...draft, kind: 'upcoming' })} className={`rounded-xl border px-3 py-2 text-left text-sm ${draft.kind === 'upcoming' ? 'border-[#FF7900] bg-[#2a1608]' : 'border-[#333]'}`}>
                  <span className="block font-medium">Upcoming</span>
                  <span className="text-xs text-[#9a9a9a]">Event cards</span>
                </button>
              </div>
              <TextArea label="Short summary" value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} />
              <TextArea label="Full story" hint="Leave a blank line between paragraphs." value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} />
              <MediaField
                label="Cover image or video"
                hint={
                  draft.kind === 'preview'
                    ? 'Promo before the scheduled date — MP4 or photo, about 1600×900. Full story is optional.'
                    : 'Wide JPG, PNG, WebP, or MP4 — about 1600×900.'
                }
                folder="events"
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                value={draft.image_path}
                onChange={(path) => setDraft({ ...draft, image_path: path })}
              />
              <div className="flex gap-2">
                <PrimaryButton type="submit">{draft.id ? 'Update event' : 'Add event'}</PrimaryButton>
                {draft.id && <QuietButton type="button" onClick={() => setDraft(blank)}>Cancel</QuietButton>}
              </div>
            </form>
          </Card>
          <Card id="backdrop" className="scroll-mt-4">
            <h2 className="text-base font-semibold">Big background at the top</h2>
            <p className="mt-1 text-sm text-[#9a9a9a]">Wide photo or MP4, about 1600×900. This sits behind the Events title.</p>
            <div className="mt-3">
              <MediaField
                label="Background"
                hint="JPG, PNG, WebP, or MP4."
                folder="events"
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                value={hero}
                onChange={(path) => void saveHero(path)}
              />
            </div>
          </Card>
          {shots.length > 0 && (
            <p className="text-xs text-[#8d8d8d]">Client photos shared with the homepage are edited under Homepage → Client photos.</p>
          )}
        </div>
      </div>
    </div>
  )
}

function EventGroup({
  title,
  hint,
  rows,
  onEdit,
  onRemove,
}: {
  title: string
  hint: string
  rows: EventRow[]
  onEdit: (event: EventRow) => void
  onRemove: (id: string) => void
}) {
  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-sm text-[#9a9a9a]">{hint}</p>
      </div>
      {rows.length === 0 && <p className="rounded-xl border border-dashed border-[#333] px-3 py-4 text-sm text-[#9a9a9a]">None yet. Use the form to add one.</p>}
      {rows.map((event) => (
        <article key={event.id} className="flex gap-3 rounded-xl border border-[#2a2a2a] bg-[#161616] p-3">
          <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-[#0c0c0c]">
            {event.image_path && (
              <EventCoverMedia pathOrUrl={event.image_path} alt="" className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{event.title}</p>
            <p className="text-xs text-[#9a9a9a]">{event.event_date} · {event.location}</p>
            <div className="mt-2 flex gap-3 text-xs">
              <button type="button" className="text-[#ffb067]" onClick={() => onEdit(event)}>Edit</button>
              <button type="button" className="text-[#ffb089]" onClick={() => event.id && onRemove(event.id)}>Remove</button>
            </div>
          </div>
        </article>
      ))}
    </section>
  )
}
