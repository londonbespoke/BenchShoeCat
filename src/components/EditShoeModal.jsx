import { useState, useEffect } from 'react'
import { X, Save, Loader2, Plus } from 'lucide-react'
import { updateShoe } from '../lib/shoeEditor'

function TagInput({ label, tags, onChange }) {
  const [inputValue, setInputValue] = useState('')

  const addTag = () => {
    const trimmed = inputValue.trim().toLowerCase()
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed])
      setInputValue('')
    }
  }

  const removeTag = (indexToRemove) => {
    onChange(tags.filter((_, idx) => idx !== indexToRemove))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTag()
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(idx)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Add ${label.toLowerCase()}...`}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent"
        />
        <button
          type="button"
          onClick={addTag}
          className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export function EditShoeModal({ shoe, onClose, onSaved }) {
  const [type, setType] = useState([])
  const [lastShape, setLastShape] = useState('')
  const [soleType, setSoleType] = useState([])
  const [materials, setMaterials] = useState([])
  const [colors, setColors] = useState([])
  const [style, setStyle] = useState([])
  const [keywords, setKeywords] = useState([])
  const [caption, setCaption] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  // Initialize form with shoe data
  useEffect(() => {
    if (shoe) {
      setType(shoe.type || [])
      setLastShape(shoe.last_shape || '')
      setSoleType(shoe.sole_type || [])
      setMaterials(shoe.materials || [])
      setColors(shoe.colors || [])
      setStyle(shoe.style || [])
      setKeywords(shoe.keywords || [])
      setCaption(shoe.caption || '')
    }
  }, [shoe])

  const handleSave = async () => {
    setSaving(true)
    setError(null)

    try {
      const updatedShoe = await updateShoe(shoe.id, {
        type: type.length > 0 ? type : null,
        last_shape: lastShape.trim() || null,
        sole_type: soleType.length > 0 ? soleType : null,
        materials: materials.length > 0 ? materials : null,
        colors: colors.length > 0 ? colors : null,
        style: style.length > 0 ? style : null,
        keywords: keywords.length > 0 ? keywords : null,
        caption: caption.trim() || null
      })

      onSaved(updatedShoe)
    } catch (err) {
      console.error('Failed to save:', err)
      setError(err.message || 'Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  if (!shoe) return null

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Edit Shoe Details</h2>
          <button
            onClick={onClose}
            disabled={saving}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)] space-y-6">
          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <TagInput
            label="Type"
            tags={type}
            onChange={setType}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last Shape
            </label>
            <input
              type="text"
              value={lastShape}
              onChange={(e) => setLastShape(e.target.value)}
              placeholder="e.g., 804, 915, etc."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            />
          </div>

          <TagInput
            label="Sole Type"
            tags={soleType}
            onChange={setSoleType}
          />

          <TagInput
            label="Material"
            tags={materials}
            onChange={setMaterials}
          />

          <TagInput
            label="Colour"
            tags={colors}
            onChange={setColors}
          />

          <TagInput
            label="Style"
            tags={style}
            onChange={setStyle}
          />

          <TagInput
            label="Keywords"
            tags={keywords}
            onChange={setKeywords}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Caption
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Original Instagram caption..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
