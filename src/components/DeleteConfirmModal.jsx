import { useState } from 'react'
import { X, Trash2, AlertTriangle, Loader2 } from 'lucide-react'
import { getImageUrl } from '../lib/supabase'
import { deleteShoe } from '../lib/shoeDeleter'

export function DeleteConfirmModal({ shoe, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)

  if (!shoe) return null

  const imageUrl = getImageUrl(shoe.cover_image_path)

  const handleDelete = async () => {
    setDeleting(true)
    setError(null)

    try {
      await deleteShoe(shoe.id)
      onDeleted()
      onClose()
    } catch (err) {
      console.error('Delete error:', err)
      setError(err.message || 'Failed to delete shoe')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="text-lg font-semibold">Delete Shoe</h2>
          </div>
          <button
            onClick={onClose}
            disabled={deleting}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex gap-4 mb-4">
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Shoe to delete"
                className="w-24 h-24 object-cover rounded-lg"
              />
            )}
            <div className="flex-1">
              {shoe.style?.length > 0 && (
                <h3 className="font-medium text-gray-900 mb-1">
                  {shoe.style.join(' / ')}
                </h3>
              )}
              {shoe.last_shape && (
                <p className="text-sm text-gray-500">Last {shoe.last_shape}</p>
              )}
              {shoe.materials?.length > 0 && (
                <p className="text-sm text-gray-500 mt-1">
                  {shoe.materials.join(', ')}
                </p>
              )}
            </div>
          </div>

          <p className="text-gray-600 mb-4">
            Are you sure you want to delete this shoe? This will remove the shoe record and all associated images. This action cannot be undone.
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={deleting}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Delete
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
