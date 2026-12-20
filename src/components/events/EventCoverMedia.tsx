import { AutoplayVideo } from '../media/AutoplayVideo.tsx'
import { isVideoMediaUrl, isVideoStoragePath, publicMediaUrl } from '../../lib/media.ts'

function eventCoverIsVideo(pathOrUrl: string) {
  return isVideoStoragePath(pathOrUrl) || isVideoMediaUrl(pathOrUrl)
}

function eventCoverSrc(pathOrUrl: string) {
  if (!pathOrUrl) return ''
  if (pathOrUrl.startsWith('http') || pathOrUrl.startsWith('/')) return pathOrUrl
  return publicMediaUrl(pathOrUrl)
}

type Props = {
  pathOrUrl: string
  className?: string
  alt?: string
  /** Show playback controls (event detail hero). Cards use muted autoplay loop. */
  controls?: boolean
}

export function EventCoverMedia({ pathOrUrl, className = '', alt = '', controls = false }: Props) {
  if (!pathOrUrl.trim()) return null
  const src = eventCoverSrc(pathOrUrl)
  if (eventCoverIsVideo(pathOrUrl)) {
    if (controls) {
      return <video src={src} className={className} controls playsInline preload="metadata" />
    }
    return <AutoplayVideo src={src} className={className} />
  }
  return <img src={src} alt={alt} className={className} />
}