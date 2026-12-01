
export default function FullscreenViewer({ media, caption, onClose }) {
  if (!media?.url) return null

  const isYouTube = media.type === 'youtube'

  const isVideo =
    media.type === 'video' ||
    media.url.includes('res.cloudinary.com/video/') ||
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(media.url)

  const getYouTubeEmbedUrl = (url) => {
    try {
      const parsed = new URL(url)
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase()

      let id = null

      if (host === 'youtu.be') {
        id = parsed.pathname.split('/').filter(Boolean)[0]
      } else if (
        ['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)
      ) {
        const parts = parsed.pathname.split('/').filter(Boolean)

        id = parsed.searchParams.get('v')

        if (!id && ['shorts', 'embed', 'live'].includes(parts[0])) {
          id = parts[1]
        }
      }

      if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return null

      return {
        embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`,
        watch: `https://www.youtube.com/watch?v=${id}`
      }
    } catch {
      return null
    }
  }

  const youtube = isYouTube ? getYouTubeEmbedUrl(media.url) : null

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/95 flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close fullscreen"
        className="absolute top-5 right-5 z-[10001] text-white text-4xl hover:text-red-400"
      >
        ×
      </button>

      <div
        className="w-full h-full flex flex-col items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex-1 min-h-0 flex items-center justify-center">
          {isYouTube ? (
            youtube ? (
              <div className="w-full max-w-5xl aspect-video">
                <iframe
                  src={youtube.embed}
                  title="YouTube template"
                  className="w-full h-full rounded-xl"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            ) : (
              <p className="text-white">
                Invalid YouTube URL.
              </p>
            )
          ) : isVideo ? (
            <video
              src={media.url}
              controls
              autoPlay
              playsInline
              className="max-w-full max-h-[85vh] object-contain"
            />
          ) : (
            <img
              src={media.url}
              alt="Fullscreen template"
              className="max-w-full max-h-[85vh] object-contain"
            />
          )}
        </div>

        {caption && (
          <p className="text-white text-sm text-center mt-4 max-w-2xl">
            {caption}
          </p>
        )}

        {youtube && (
          <a
            href={youtube.watch}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
          >
            Watch on YouTube
          </a>
        )}
      </div>
    </div>
  )
}
