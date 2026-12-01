
import { useState } from 'react'
import { motion } from 'framer-motion'
import FullscreenViewer from './FullscreenViewer'
import { likeTemplate, viewTemplate } from '../../services/templateService'
import { useAuth } from '../../context/AuthContext'

// Supports youtube.com, youtu.be, Shorts, embed, and live URLs
const getYouTubeInfo = (url) => {
  if (!url) return null

  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0]
      if (!id) return null

      return {
        id,
        thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
        watchUrl: `https://www.youtube.com/watch?v=${id}`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`
      }
    }

    const isYouTubeHost = [
      'youtube.com',
      'm.youtube.com',
      'youtube-nocookie.com'
    ].includes(host)

    if (!isYouTubeHost) return null

    const pathParts = parsed.pathname.split('/').filter(Boolean)

    let id = parsed.searchParams.get('v')

    if (!id && ['shorts', 'embed', 'live'].includes(pathParts[0])) {
      id = pathParts[1]
    }

    if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return null

    return {
      id,
      thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`
    }
  } catch {
    return null
  }
}

const isCloudinaryVideo = (url = '') => {
  return (
    url.includes('res.cloudinary.com') &&
    (url.includes('/video/') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url))
  )
}

export default function TemplateCard({ template, onEdit, onDelete }) {
  const { user } = useAuth()

  const [likes, setLikes] = useState(template.likes || 0)
  const [views, setViews] = useState(template.views || 0)
  const [liked, setLiked] = useState(false)
  const [likeLoading, setLikeLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const ownerId =
    template.userId?._id ||
    template.userId ||
    template.createdBy?._id ||
    template.createdBy

  const currentUserId = user?._id || user?.id

  const isOwner = Boolean(
    currentUserId &&
    ownerId &&
    String(currentUserId) === String(ownerId)
  )

  const url = template.mediaUrl || ''
  const ytInfo = getYouTubeInfo(url)

  const handleLike = async (e) => {
    e.stopPropagation()

    if (liked || likeLoading) return

    try {
      setLikeLoading(true)
      const updated = await likeTemplate(template._id)

      setLikes(updated.likes)
      setLiked(true)
    } catch (error) {
      console.error('Failed to like template:', error)
    } finally {
      setLikeLoading(false)
    }
  }

  const handleView = async () => {
    try {
      const updated = await viewTemplate(template._id)
      setViews(updated.views)
    } catch (error) {
      console.error('Failed to update template views:', error)
    }
  }

  const handleDownload = async () => {
    // YouTube does not provide a normal direct media download here.
    // Open the original video instead.
    if (ytInfo) {
      window.open(ytInfo.watchUrl, '_blank', 'noopener,noreferrer')
      return
    }

    try {
      setDownloading(true)

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('Failed to download media')
      }

      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)

      const ext =
        template.mediaType === 'video' || isCloudinaryVideo(url)
          ? 'mp4'
          : 'jpg'

      const safeMovie = (template.movie || 'meme').replace(/[^\w-]+/g, '_')
      const safeActor = (template.actor || 'media').replace(/[^\w-]+/g, '_')

      const a = document.createElement('a')
      a.href = blobUrl
      a.download = `${safeMovie}_${safeActor}.${ext}`

      document.body.appendChild(a)
      a.click()
      a.remove()

      URL.revokeObjectURL(blobUrl)
    } catch (error) {
      console.error('Download failed:', error)
      alert('Unable to download this media. Please try opening it directly.')
    } finally {
      setDownloading(false)
    }
  }

  const handleMediaClick = () => {
    handleView()
    setFullscreen(true)
  }

  const renderMedia = () => {
    // YouTube thumbnail
    if (ytInfo) {
      return (
        <div
          onClick={handleMediaClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              handleMediaClick()
            }
          }}
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '9/16',
            cursor: 'pointer',
            background: '#000'
          }}
        >
          <img
            src={ytInfo.thumbnail}
            alt={template.movie || 'YouTube template'}
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src =
                `https://img.youtube.com/vi/${ytInfo.id}/mqdefault.jpg`
            }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block'
            }}
          />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: '#ff0000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>

          <span
            style={{
              position: 'absolute',
              bottom: 10,
              right: 10,
              background: 'rgba(0,0,0,0.75)',
              color: 'white',
              padding: '4px 9px',
              borderRadius: 6,
              fontSize: 12
            }}
          >
            YouTube
          </span>
        </div>
      )
    }

    // Cloudinary video
    if (template.mediaType === 'video' || isCloudinaryVideo(url)) {
      return (
        <div
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '9/16',
            background: '#000'
          }}
        >
          <video
            src={url}
            controls
            playsInline
            preload="metadata"
            onPlay={handleView}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block'
            }}
          />

          <button
            type="button"
            onClick={handleMediaClick}
            className="absolute top-2 right-2 bg-black/70 text-white rounded-lg px-3 py-1 text-xs"
          >
            ⛶ Fullscreen
          </button>
        </div>
      )
    }

    // Normal image
    return (
      <div
        onClick={handleMediaClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleMediaClick()
          }
        }}
        style={{
          width: '100%',
          aspectRatio: '9/16',
          cursor: 'pointer',
          overflow: 'hidden',
          background: '#000'
        }}
      >
        <img
          src={url}
          alt={template.movie || 'Template'}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block'
          }}
        />
      </div>
    )
  }

  return (
    <>
      <motion.div
        whileHover={{ y: -5 }}
        className="rounded-3xl overflow-hidden border border-white/10"
        style={{ background: '#1e293b' }}
      >
        {renderMedia()}

        <div className="p-5">
          <h3 className="font-bold text-xl text-white">
            {template.movie}
          </h3>

          <p className="text-sm text-purple-400 mt-1">
            {template.actor}
          </p>

          <p className="text-gray-400 mt-3 line-clamp-3">
            {template.dialogue}
          </p>

          <div className="flex justify-between mt-4 text-sm text-gray-400">
            <button
              type="button"
              onClick={handleLike}
              disabled={liked || likeLoading}
              className={`flex items-center gap-1 transition ${
                liked ? 'text-red-400' : 'hover:text-red-400'
              }`}
            >
              {liked ? '❤️' : '🤍'} {likes}
            </button>

            <span>👁 {views}</span>
          </div>

          {isOwner && (
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={onEdit}
                className="flex-1 py-2 rounded-xl bg-primary/20 text-primary hover:bg-primary/30 transition text-sm font-semibold"
              >
                ✏️ Edit
              </button>

              <button
                type="button"
                onClick={onDelete}
                className="flex-1 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition text-sm font-semibold"
              >
                🗑️ Delete
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="w-full mt-2 py-2 rounded-xl bg-green-500/20 text-green-400 hover:bg-green-500/30 transition text-sm font-semibold disabled:opacity-50"
          >
            {downloading ? '⏳ Downloading...' : '⬇️ Download'}
          </button>
        </div>
      </motion.div>

      {fullscreen && (
        <FullscreenViewer
          media={{
            url,
            type: ytInfo ? 'youtube' : template.mediaType
          }}
          caption={`${template.movie || ''} • ${template.actor || ''} — "${template.dialogue || ''}"`}
          onClose={() => setFullscreen(false)}
        />
      )}
    </>
  )
}
