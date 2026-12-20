import { useEffect, useMemo, useState } from 'react'
import { CLIENT_RESULTS_PAGE_SIZE, displayClientResultSrc } from '../../lib/clientShowcase.ts'

type Props = {
  images: string[]
  pageSize?: number
}

export function ClientResultsGallery({ images, pageSize = CLIENT_RESULTS_PAGE_SIZE }: Props) {
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(images.length / pageSize))

  useEffect(() => {
    setPage(1)
  }, [images.length])

  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  const visible = useMemo(() => {
    const start = (page - 1) * pageSize
    return images.slice(start, start + pageSize)
  }, [images, page, pageSize])

  return (
    <>
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-5">
        {visible.map((src) => (
          <img
            key={src}
            src={displayClientResultSrc(src)}
            alt="Client piercing result"
            className="aspect-[3/4] w-full rounded-[10px] border border-rbp-border/60 object-cover"
          />
        ))}
      </div>
      {pageCount > 1 && (
        <div className="mx-auto mt-8 flex max-w-5xl flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 1}
            className="h-10 rounded-full border border-rbp-border px-4 text-[13px] text-white disabled:opacity-40"
          >
            Previous
          </button>
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              aria-current={n === page ? 'page' : undefined}
              className={`h-10 w-10 rounded-full text-[13px] font-semibold ${
                n === page ? 'bg-rbp-accent text-black' : 'border border-rbp-border text-white'
              }`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage((p) => p + 1)}
            disabled={page === pageCount}
            className="h-10 rounded-full border border-rbp-border px-4 text-[13px] text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </>
  )
}