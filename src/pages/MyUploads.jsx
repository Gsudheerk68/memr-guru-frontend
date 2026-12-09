
import { useEffect, useState } from 'react'

import {
  getMyMemes,
  updateMeme,
  deleteMeme
} from '../services/memeService'

import {
  getMyTemplates,
  updateTemplate,
  deleteTemplate
} from '../services/templateService'

// Displays an image, video, or YouTube video.
function MediaPreview({ item }) {
  const url = item.mediaUrl || ''

  const isYouTube =
    url.includes('youtube.com') || url.includes('youtu.be')

  const getYouTubeEmbedUrl = (link) => {
    const match = link.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([^?&/]+)/
    )

    return match ? `https://www.youtube.com/embed/${match[1]}` : null
  }

  if (isYouTube) {
    const embedUrl = getYouTubeEmbedUrl(url)

    return embedUrl ? (
      <iframe
        src={embedUrl}
        title="YouTube video"
        className="w-full h-full"
        allowFullScreen
      />
    ) : (
      <div className="flex items-center justify-center h-full text-gray-400">
        Video preview unavailable
      </div>
    )
  }

  if (item.mediaType === 'video') {
    return (
      <video
        src={url}
        controls
        className="w-full h-full object-contain"
      />
    )
  }

  return (
    <img
      src={url}
      alt={item.caption || item.movie || 'Uploaded media'}
      className="w-full h-full object-contain"
    />
  )
}

export default function MyUploads() {
  const [activeTab, setActiveTab] = useState('memes')

  const [memes, setMemes] = useState([])
  const [templates, setTemplates] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [openMenu, setOpenMenu] = useState(null)
  const [editingItem, setEditingItem] = useState(null)
  const [saving, setSaving] = useState(false)

  const [editForm, setEditForm] = useState({
    caption: '',
    movie: '',
    actor: '',
    dialogue: ''
  })

  // Fetch the logged-in user's uploads.
  const loadUploads = async () => {
    try {
      setLoading(true)
      setError('')

      const [myMemes, myTemplates] = await Promise.all([
        getMyMemes(),
        getMyTemplates()
      ])

      setMemes(myMemes)
      setTemplates(myTemplates)
    } catch (err) {
      console.error('Failed to load uploads:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load your uploads. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUploads()
  }, [])

  // Open the edit modal.
  const handleEdit = (item, type) => {
    setEditingItem({ item, type })

    if (type === 'meme') {
      setEditForm({
        caption: item.caption || '',
        movie: '',
        actor: '',
        dialogue: ''
      })
    } else {
      setEditForm({
        caption: '',
        movie: item.movie || '',
        actor: item.actor || '',
        dialogue: item.dialogue || ''
      })
    }

    setOpenMenu(null)
  }

  // Save edited details.
  const handleUpdate = async (e) => {
    e.preventDefault()

    if (!editingItem) return

    try {
      setSaving(true)

      const { item, type } = editingItem

      if (type === 'meme') {
        await updateMeme(item._id, {
          caption: editForm.caption
        })
      } else {
        await updateTemplate(item._id, {
          movie: editForm.movie,
          actor: editForm.actor,
          dialogue: editForm.dialogue
        })
      }

      setEditingItem(null)
      await loadUploads()
    } catch (err) {
      console.error('Update failed:', err)

      alert(
        err.response?.data?.message ||
        'Failed to update. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete an uploaded item.
  const handleDelete = async (item, type) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this upload?'
    )

    if (!confirmed) return

    try {
      setOpenMenu(null)

      if (type === 'meme') {
        await deleteMeme(item._id)
        setMemes((prev) =>
          prev.filter((meme) => meme._id !== item._id)
        )
      } else {
        await deleteTemplate(item._id)
        setTemplates((prev) =>
          prev.filter((template) => template._id !== item._id)
        )
      }
    } catch (err) {
      console.error('Delete failed:', err)

      alert(
        err.response?.data?.message ||
        'Failed to delete. Please try again.'
      )
    }
  }

  const currentItems =
    activeTab === 'memes' ? memes : templates

  const currentType =
    activeTab === 'memes' ? 'meme' : 'template'

  return (
    <div className="min-h-screen pt-28 pb-16 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Page heading */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text">
            My Uploads
          </h1>

          <p className="text-gray-400 mt-2">
            Manage your uploaded memes and templates.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 border-b border-gray-700 mb-8">
          <button
            onClick={() => {
              setActiveTab('memes')
              setOpenMenu(null)
            }}
            className={`pb-3 font-semibold transition ${
              activeTab === 'memes'
                ? 'text-purple-400 border-b-2 border-purple-500'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            My Memes ({memes.length})
          </button>

          <button
            onClick={() => {
              setActiveTab('templates')
              setOpenMenu(null)
            }}
            className={`pb-3 font-semibold transition ${
              activeTab === 'templates'
                ? 'text-purple-400 border-b-2 border-purple-500'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            My Templates ({templates.length})
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-20 text-gray-400">
            Loading your uploads...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center py-16">
            <p className="text-red-400 mb-4">{error}</p>

            <button
              onClick={loadUploads}
              className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && currentItems.length === 0 && (
          <div className="text-center py-20 rounded-2xl bg-white/5 border border-white/10">
            <h2 className="text-xl font-semibold mb-2">
              No {activeTab} uploaded yet
            </h2>

            <p className="text-gray-400">
              Your uploaded {activeTab} will appear here.
            </p>
          </div>
        )}

        {/* Upload cards */}
        {!loading && !error && currentItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

            {currentItems.map((item) => {
              const menuId = `${currentType}-${item._id}`

              return (
                <div
                  key={item._id}
                  className="relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-purple-500/50 transition"
                >
                  {/* Media */}
                  <div className="relative aspect-[4/5] bg-black/40">
                    <MediaPreview item={item} />

                    {/* Three-dot menu */}
                    <div className="absolute top-3 right-3 z-10">
                      <button
                        onClick={() =>
                          setOpenMenu(
                            openMenu === menuId ? null : menuId
                          )
                        }
                        className="w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white text-2xl flex items-center justify-center"
                        aria-label="Upload options"
                      >
                        ⋮
                      </button>

                      {openMenu === menuId && (
                        <div className="absolute right-0 mt-2 w-36 rounded-xl bg-gray-900 border border-gray-700 shadow-xl overflow-hidden">
                          <button
                            onClick={() =>
                              handleEdit(item, currentType)
                            }
                            className="w-full text-left px-4 py-3 hover:bg-white/10 text-sm"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(item, currentType)
                            }
                            className="w-full text-left px-4 py-3 hover:bg-red-500/20 text-red-400 text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-4">
                    {currentType === 'meme' ? (
                      <h3 className="font-semibold truncate">
                        {item.caption || 'Untitled meme'}
                      </h3>
                    ) : (
                      <>
                        <h3 className="font-semibold truncate">
                          {item.movie || 'Untitled template'}
                        </h3>

                        <p className="text-sm text-gray-400 mt-1 truncate">
                          {item.actor}
                        </p>

                        <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                          {item.dialogue}
                        </p>
                      </>
                    )}

                    <div className="flex justify-between text-xs text-gray-500 mt-4">
                      <span>Likes: {item.likes || 0}</span>
                      <span>Views: {item.views || 0}</span>
                    </div>
                  </div>
                </div>
              )
            })}

          </div>
        )}
      </div>

      {/* Edit modal */}
      {editingItem && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-gray-900 border border-gray-700 rounded-2xl p-6">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                Edit {editingItem.type === 'meme' ? 'Meme' : 'Template'}
              </h2>

              <button
                onClick={() => setEditingItem(null)}
                className="text-gray-400 hover:text-white text-2xl"
                aria-label="Close edit dialog"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">

              {editingItem.type === 'meme' ? (
                <div>
                  <label className="block text-sm mb-2">
                    Caption
                  </label>

                  <textarea
                    value={editForm.caption}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        caption: e.target.value
                      })
                    }
                    rows="3"
                    className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:border-purple-500"
                    placeholder="Enter meme caption"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm mb-2">
                      Movie
                    </label>

                    <input
                      value={editForm.movie}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          movie: e.target.value
                        })
                      }
                      className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-2">
                      Actor
                    </label>

                    <input
                      value={editForm.actor}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          actor: e.target.value
                        })
                      }
                      className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-2">
                      Dialogue
                    </label>

                    <textarea
                      value={editForm.dialogue}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          dialogue: e.target.value
                        })
                      }
                      rows="3"
                      className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:border-purple-500"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  )
}

