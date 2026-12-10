
import { useEffect, useState } from 'react'
import TemplateCard from '../components/cards/TemplateCard'
import {
  getTemplates,
  updateTemplate,
  deleteTemplate
} from '../services/templateService'

const PER_PAGE_OPTIONS = [8, 12, 16, 24, 'All']

const SORT_OPTIONS = [
  { value: 'newest', label: '🆕 Newest' },
  { value: 'trending', label: '🔥 Trending' },
  { value: 'likes', label: '❤️ Most Liked' },
  { value: 'views', label: '👁 Most Viewed' }
]

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('newest')
  const [perPage, setPerPage] = useState(12)

  const [editingTemplate, setEditingTemplate] = useState(null)
  const [editForm, setEditForm] = useState({
    movie: '',
    actor: '',
    dialogue: ''
  })

  const [editLoading, setEditLoading] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    try {
      const data = await getTemplates()

      if (!Array.isArray(data)) {
        throw new Error('Templates API did not return an array')
      }

      setTemplates(data)
    } catch (error) {
      console.error('Failed to fetch templates:', error)
    } finally {
      setLoading(false)
    }
  }

  // Open edit modal
  const handleEditOpen = (template) => {
    setEditingTemplate(template)

    setEditForm({
      movie: template.movie || '',
      actor: template.actor || '',
      dialogue: template.dialogue || ''
    })
  }

  // Save edited template
  const handleEditSave = async () => {
    try {
      setEditLoading(true)

      const updated = await updateTemplate(
        editingTemplate._id,
        editForm
      )

      setTemplates(prev =>
        prev.map(t => t._id === updated._id ? updated : t)
      )

      setEditingTemplate(null)
    } catch (error) {
      console.error('Failed to update template:', error)
    } finally {
      setEditLoading(false)
    }
  }

  // Delete template
  const handleDelete = async () => {
    try {
      setDeleteLoading(true)

      await deleteTemplate(deleteConfirm._id)

      setTemplates(prev =>
        prev.filter(t => t._id !== deleteConfirm._id)
      )

      setDeleteConfirm(null)
    } catch (error) {
      console.error('Failed to delete template:', error)
    } finally {
      setDeleteLoading(false)
    }
  }

  // Search filter
  const searched = templates.filter(item =>
    item.movie?.toLowerCase().includes(search.toLowerCase()) ||
    item.actor?.toLowerCase().includes(search.toLowerCase()) ||
    item.dialogue?.toLowerCase().includes(search.toLowerCase())
  )

  // Sorting
  const sorted = [...searched].sort((a, b) => {
    if (sortBy === 'likes') {
      return (b.likes || 0) - (a.likes || 0)
    }

    if (sortBy === 'views') {
      return (b.views || 0) - (a.views || 0)
    }

    if (sortBy === 'trending') {
      return (b.likes || 0) - (a.likes || 0)
    }

    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  // Display count
  const displayed =
    perPage === 'All'
      ? sorted
      : sorted.slice(0, perPage)

  const inputStyle =
    'w-full min-w-0 rounded-xl border border-white/10 bg-background px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/30'

  const buttonStyle =
    'shrink-0 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:text-sm'

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl overflow-hidden px-3 py-6 sm:px-6 sm:py-10 lg:px-8">

      {/* Page Header */}
      <div className="mb-7 space-y-5 sm:mb-9">

        <div>
          <h1 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl">
            Meme Templates
          </h1>

          <p className="mt-2 text-sm text-gray-400 sm:text-base">
            Explore, search and discover your favourite templates.
          </p>
        </div>

        {/* Search */}
        <div className="w-full">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by movie, actor or dialogue..."
            className={inputStyle}
          />
        </div>

        {/* Sorting */}
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-400">
            Sort templates by
          </p>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setSortBy(opt.value)}
                aria-pressed={sortBy === opt.value}
                className={`${buttonStyle} ${
                  sortBy === opt.value
                    ? 'bg-primary text-white'
                    : 'glass text-gray-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Per page */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">
            <span className="shrink-0 text-sm text-gray-400">
              Show:
            </span>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {PER_PAGE_OPTIONS.map(n => (
                <button
                  key={n}
                  onClick={() => setPerPage(n)}
                  aria-pressed={perPage === n}
                  className={`${buttonStyle} ${
                    perPage === n
                      ? 'bg-primary text-white'
                      : 'glass text-gray-400 hover:text-white'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Results count */}
          {!loading && (
            <p className="text-xs text-gray-400 sm:text-sm">
              Showing {displayed.length} of {searched.length} templates
            </p>
          )}
        </div>

      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-60 items-center justify-center">
          <p className="text-base text-gray-400 sm:text-xl">
            Loading Templates...
          </p>
        </div>

      ) : displayed.length === 0 ? (

        /* Empty State */
        <div className="flex min-h-60 flex-col items-center justify-center text-center">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            No Templates Found
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Try searching with a different movie or actor name.
          </p>
        </div>

      ) : (

        /* Template Grid */
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-6">
          {displayed.map(template => (
            <TemplateCard
              key={template._id}
              template={template}
              onEdit={() => handleEditOpen(template)}
              onDelete={() => setDeleteConfirm(template)}
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6">

          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-8">

            <h2 className="mb-2 text-xl font-bold text-white sm:text-2xl">
              Edit Template
            </h2>

            <p className="mb-5 text-sm text-gray-400">
              Update the template details below.
            </p>

            <div className="grid gap-4">
              <input
                value={editForm.movie}
                onChange={e =>
                  setEditForm({ ...editForm, movie: e.target.value })
                }
                placeholder="Movie Name"
                className={inputStyle}
              />

              <input
                value={editForm.actor}
                onChange={e =>
                  setEditForm({ ...editForm, actor: e.target.value })
                }
                placeholder="Actor Name"
                className={inputStyle}
              />

              <textarea
                value={editForm.dialogue}
                onChange={e =>
                  setEditForm({ ...editForm, dialogue: e.target.value })
                }
                placeholder="Dialogue"
                rows={4}
                className={`${inputStyle} resize-y`}
              />
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={() => setEditingTemplate(null)}
                disabled={editLoading}
                className="flex-1 rounded-xl glass py-3 font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleEditSave}
                disabled={editLoading}
                className="flex-1 rounded-xl bg-primary py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {editLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6">

          <div className="w-full max-w-md rounded-2xl bg-surface p-5 text-center shadow-2xl sm:rounded-3xl sm:p-8">

            <h2 className="text-xl font-bold text-white sm:text-2xl">
              Delete Template?
            </h2>

            <p className="my-5 break-words text-sm text-gray-400 sm:text-base">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-white">
                {deleteConfirm.movie}
              </span>
              ? This cannot be undone.
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleteLoading}
                className="flex-1 rounded-xl glass py-3 font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="flex-1 rounded-xl bg-red-500 py-3 font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {deleteLoading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>

          </div>
        </div>
      )}

    </main>
  )
}

