
export default function FullscreenViewer({ media, caption, onClose }) {
  if (!media?.url) return null

  const isVideo =
    media.type === 'video' ||
    media.url.includes('/video/')

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/95 flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-5 right-5 text-white text-3xl z-50 hover:text-red-400"
        aria-label="Close fullscreen"
      >
        ×
      </button>

      <div
        className="w-full h-full flex flex-col items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {isVideo ? (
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
            alt="Fullscreen preview"
            className="max-w-full max-h-[85vh] object-contain"
          />
        )}

        {caption && (
          <p className="text-white text-sm text-center mt-4 max-w-2xl">
            {caption}
          </p>
        )}
      </div>
    </div>
  )
}

