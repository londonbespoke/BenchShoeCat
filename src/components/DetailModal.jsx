import { useEffect, useState, useMemo } from 'react'
import { X, Trash2, Pencil } from 'lucide-react'
import { ImageCarousel } from './ImageCarousel'
import { ImageLightbox } from './ImageLightbox'
import { EditShoeModal } from './EditShoeModal'
import { useAdmin } from '../contexts/AdminContext'

export function DetailModal({ shoe: initialShoe, onClose, onDelete, onUpdated }) {
  const { isAdmin } = useAdmin()
  const [shoe, setShoe] = useState(initialShoe)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [editModalOpen, setEditModalOpen] = useState(false)

  // Update local state when prop changes
  useEffect(() => {
    setShoe(initialShoe)
  }, [initialShoe])

  // Build images array for lightbox
  const allImages = useMemo(() => {
    if (!shoe) return []
    return [
      { path: shoe.cover_image_path, isCover: true },
      ...(shoe.shoe_images || []).map(img => ({ path: img.image_path, isCover: false }))
    ].filter(img => img.path)
  }, [shoe])

  const handleImageClick = (index) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  // Close on escape key (only when lightbox and edit modal are not open)
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !lightboxOpen && !editModalOpen) onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose, lightboxOpen, editModalOpen])

  const handleSaved = (updatedShoe) => {
    setShoe({ ...shoe, ...updatedShoe })
    setEditModalOpen(false)
    onUpdated?.()
  }

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  if (!shoe) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col md:flex-row h-full max-h-[90vh]">
          {/* Image section */}
          <div className="md:w-1/2 p-4 bg-gray-50">
            <ImageCarousel
              images={shoe.shoe_images}
              coverImage={shoe.cover_image_path}
              onImageClick={handleImageClick}
            />
          </div>

          {/* Details section */}
          <div className="md:w-1/2 p-6 overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <div>
                {shoe.style?.length > 0 && (
                  <h2 className="text-xl font-semibold text-gray-900">
                    {shoe.style.join(' / ')}
                  </h2>
                )}
                {shoe.last_shape && (
                  <p className="text-gray-500 mt-1">Last {shoe.last_shape}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <>
                    <button
                      onClick={() => setEditModalOpen(true)}
                      className="p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 rounded-lg transition-colors"
                      aria-label="Edit shoe"
                    >
                      <Pencil className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onDelete(shoe)}
                      className="p-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition-colors"
                      aria-label="Delete shoe"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </>
                )}
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Attributes */}
            <div className="space-y-4">
              {shoe.materials?.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                    Materials
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {shoe.materials.map((material, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm capitalize"
                      >
                        {material}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {shoe.colors?.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                    Colors
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {shoe.colors.map((color, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm capitalize"
                      >
                        {color}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {shoe.keywords?.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                    Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {shoe.keywords.slice(0, 10).map((keyword, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-gray-900 text-white rounded-full text-sm"
                      >
                        #{keyword}
                      </span>
                    ))}
                    {shoe.keywords.length > 10 && (
                      <span className="px-3 py-1 text-gray-500 text-sm">
                        +{shoe.keywords.length - 10} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {shoe.caption && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                    Original Caption
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {shoe.caption}
                    </p>
                  </div>
                </div>
              )}

              {shoe.ig_post_id && (
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-400">
                    Instagram Post ID: {shoe.ig_post_id}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image Lightbox */}
      {lightboxOpen && (
        <ImageLightbox
          images={allImages}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {/* Edit Modal */}
      {editModalOpen && (
        <EditShoeModal
          shoe={shoe}
          onClose={() => setEditModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
