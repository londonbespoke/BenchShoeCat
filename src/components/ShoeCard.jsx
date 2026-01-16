import { Trash2 } from 'lucide-react'
import { getImageUrl } from '../lib/supabase'
import { useAdmin } from '../contexts/AdminContext'

export function ShoeCard({ shoe, onClick, onDelete }) {
  const { isAdmin } = useAdmin()
  const imageUrl = getImageUrl(shoe.cover_image_path)

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100"
    >
      <div className="aspect-square relative overflow-hidden bg-gray-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={shoe.style?.join(', ') || 'Shoe'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No image
          </div>
        )}
        {shoe.shoe_images?.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
            +{shoe.shoe_images.length - 1}
          </div>
        )}
        {isAdmin && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(shoe)
            }}
            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-lg"
            title="Delete shoe"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-4">
        {shoe.style?.length > 0 && (
          <h3 className="font-medium text-gray-900 text-sm mb-2 line-clamp-1">
            {shoe.style.join(' / ')}
          </h3>
        )}

        <div className="flex flex-wrap gap-1.5">
          {shoe.materials?.slice(0, 2).map((material, idx) => (
            <span
              key={idx}
              className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full"
            >
              {material}
            </span>
          ))}
          {shoe.last_shape && (
            <span className="text-xs px-2 py-0.5 bg-gray-900 text-white rounded-full">
              Last {shoe.last_shape}
            </span>
          )}
        </div>

        {shoe.colors?.length > 0 && (
          <div className="mt-2 flex gap-1">
            {shoe.colors.slice(0, 4).map((color, idx) => (
              <span
                key={idx}
                className="text-xs text-gray-500 capitalize"
              >
                {idx > 0 && '/'} {color}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
