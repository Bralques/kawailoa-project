export type VideoEmbed =
  | { kind: "iframe"; src: string; thumbnail?: string }
  | { kind: "file"; src: string }

const VIDEO_FILE_RE = /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i

/**
 * Turns a material link into something playable inline. Returns null when
 * the link is not a recognised video (it should then just be opened).
 */
export function getVideoEmbed(link: string): VideoEmbed | null {
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\.|^m\./, "")

  if (host === "youtu.be" || host.endsWith("youtube.com")) {
    let id: string | null = null
    if (host === "youtu.be") id = url.pathname.slice(1)
    else if (url.pathname === "/watch") id = url.searchParams.get("v")
    else {
      const m = url.pathname.match(/^\/(embed|shorts|live)\/([^/?#]+)/)
      if (m) id = m[2]
    }
    if (!id) return null
    return {
      kind: "iframe",
      src: `https://www.youtube.com/embed/${id}?rel=0`,
      thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    }
  }

  if (host.endsWith("vimeo.com")) {
    const m = url.pathname.match(/\/(\d+)/)
    if (!m) return null
    return { kind: "iframe", src: `https://player.vimeo.com/video/${m[1]}` }
  }

  if (host === "drive.google.com") {
    const m = url.pathname.match(/\/file\/d\/([^/]+)/)
    const id = m?.[1] ?? url.searchParams.get("id")
    if (!id) return null
    return { kind: "iframe", src: `https://drive.google.com/file/d/${id}/preview` }
  }

  if (VIDEO_FILE_RE.test(url.pathname)) return { kind: "file", src: link }

  return null
}
