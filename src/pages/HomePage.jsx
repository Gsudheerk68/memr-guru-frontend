
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/common/Hero'
import TemplateCard from '../components/cards/TemplateCard'
import { getTemplates } from '../services/templateService'

export default function HomePage() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const templatesPerPage = 8

  useEffect(() => {
    getTemplates()
      .then(data => {
        if (!Array.isArray(data)) {
          throw new Error('Templates API did not return an array')
        }

        const sorted = [...data].sort(
          (a, b) => (b.likes || 0) - (a.likes || 0)
        )

        setTemplates(sorted)
      })
      .catch(err => {
        console.error('Failed to load templates:', err)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = (id) => {
    setTemplates(prev => prev.filter(t => t._id !== id))
  }

  // Pagination calculations
  const totalPages = Math.ceil(templates.length / templatesPerPage)

  const startIndex = (currentPage - 1) * templatesPerPage
  const endIndex = startIndex + templatesPerPage

  const currentTemplates = templates.slice(startIndex, endIndex)

  const goToPage = (page) => {
    setCurrentPage(page)
  }

  const handleDeleteTemplate = (id) => {
    handleDelete(id)

    // Return to previous page if current page becomes empty
    if (currentTemplates.length === 1 && currentPage > 1) {
      setCurrentPage(prev => prev - 1)
    }
  }

  return (
    <main className="w-full overflow-hidden">
      <Hero />

      <section className="mx-auto w-full max-w-7xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8">

        {/* Heading */}
        <div className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
              🔥 Trending Templates
            </h2>
            <p className="mt-1 text-xs text-gray-400 sm:text-sm">
              Discover the most popular templates.
            </p>
          </div>

          <Link
            to="/templates"
            className="shrink-0 text-sm font-semibold text-primary transition hover:opacity-80 sm:text-base"
          >
            View All →
          </Link>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <p className="text-gray-400">Loading Templates...</p>
          </div>

        ) : templates.length === 0 ? (

          /* Empty state */
          <div className="flex min-h-60 flex-col items-center justify-center gap-4 text-center">
            <h3 className="text-lg font-semibold text-gray-300">
              No templates yet.
            </h3>

            <Link
              to="/upload"
              className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
            >
              Upload the first one!
            </Link>
          </div>

        ) : (
          <>
            {/* Template Grid */}
            <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-6">
              {currentTemplates.map(template => (
                <TemplateCard
                  key={template._id}
                  template={template}
                  onEdit={() => {}}
                  onDelete={() => handleDeleteTemplate(template._id)}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex flex-col items-center gap-4">

                <p className="text-xs text-gray-400 sm:text-sm">
                  Showing {startIndex + 1}–
                  {Math.min(endIndex, templates.length)} of {templates.length} templates
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">

                  {/* Previous */}
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ← Prev
                  </button>

                  {/* Page numbers */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      aria-current={currentPage === page ? 'page' : undefined}
                      className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition ${
                        currentPage === page
                          ? 'bg-primary text-white'
                          : 'border border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  {/* Next */}
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Next →
                  </button>

                </div>
              </div>
            )}
          </>
        )}

      </section>
    </main>
  )
}

