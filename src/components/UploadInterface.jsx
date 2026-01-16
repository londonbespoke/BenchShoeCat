import { useState, useCallback } from 'react'
import { X, Upload, Image, Trash2, GripVertical, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { supabase, getImageUrl } from '../lib/supabase'
import { parseCaption, formatParsedData } from '../lib/captionParser'

export function UploadInterface({ isOpen, onClose, onSuccess }) {
  const [files, setFiles] = useState([])
  const [caption, setCaption] = useState('')
  const [parsedData, setParsedData] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      file => file.type.startsWith('image/')
    )
    addFiles(droppedFiles)
  }, [])

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(
      file => file.type.startsWith('image/')
    )
    addFiles(selectedFiles)
  }

  const addFiles = (newFiles) => {
    const filesWithPreview = newFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      id: Math.random().toString(36).substr(2, 9)
    }))
    setFiles(prev => [...prev, ...filesWithPreview])
  }

  const removeFile = (id) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === id)
      if (file?.preview) URL.revokeObjectURL(file.preview)
      return prev.filter(f => f.id !== id)
    })
  }

  const moveFile = (index, direction) => {
    setFiles(prev => {
      const newFiles = [...prev]
      const targetIndex = direction === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= newFiles.length) return prev
      ;[newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]]
      return newFiles
    })
  }

  const handleCaptionChange = (e) => {
    const newCaption = e.target.value
    setCaption(newCaption)
    if (newCaption.trim()) {
      const parsed = parseCaption(newCaption)
      setParsedData(parsed)
    } else {
      setParsedData(null)
    }
  }

  const resetForm = () => {
    files.forEach(f => {
      if (f.preview) URL.revokeObjectURL(f.preview)
    })
    setFiles([])
    setCaption('')
    setParsedData(null)
    setError(null)
    setSuccess(false)
  }

  const handleSubmit = async () => {
    if (files.length === 0) {
      setError('Please add at least one image')
      return
    }

    setUploading(true)
    setError(null)

    try {
      // Upload all images to storage
      const uploadedPaths = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i].file
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${i}.${fileExt}`
        const filePath = `uploads/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('shoe-images')
          .upload(filePath, file)

        if (uploadError) throw uploadError
        uploadedPaths.push(filePath)
      }

      // Prepare data for database
      const formattedData = parsedData ? formatParsedData(parsedData) : {}
      const shoeData = {
        cover_image_path: uploadedPaths[0],
        caption: caption || null,
        ...formattedData
      }

      // Insert shoe record
      const { data: shoe, error: insertError } = await supabase
        .from('shoes')
        .insert(shoeData)
        .select()
        .single()

      if (insertError) throw insertError

      // Insert additional images if more than one
      if (uploadedPaths.length > 1) {
        const imageRecords = uploadedPaths.slice(1).map((path, index) => ({
          shoe_id: shoe.id,
          image_path: path,
          position: index + 1
        }))

        const { error: imagesError } = await supabase
          .from('shoe_images')
          .insert(imageRecords)

        if (imagesError) throw imagesError
      }

      setSuccess(true)
      setTimeout(() => {
        resetForm()
        onClose()
        onSuccess?.()
      }, 1500)
    } catch (err) {
      console.error('Upload error:', err)
      setError(err.message || 'Failed to upload. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Upload Shoes</h2>
          <button
            onClick={() => { resetForm(); onClose(); }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {success ? (
            <div className="flex flex-col items-center justify-center py-12">
              <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
              <p className="text-lg font-medium text-gray-900">Upload Successful!</p>
              <p className="text-gray-500">Your shoe has been added to the catalog.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Left side - Images */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Images</h3>

                {/* Drop zone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`
                    border-2 border-dashed rounded-xl p-8 text-center transition-colors
                    ${dragOver
                      ? 'border-gray-900 bg-gray-50'
                      : 'border-gray-300 hover:border-gray-400'
                    }
                  `}
                >
                  <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-2">
                    Drag and drop images here
                  </p>
                  <p className="text-sm text-gray-400 mb-4">or</p>
                  <label className="inline-block px-4 py-2 bg-gray-900 text-white rounded-lg cursor-pointer hover:bg-gray-800 transition-colors">
                    Browse Files
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Image previews */}
                {files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-sm text-gray-500">
                      {files.length} image{files.length !== 1 ? 's' : ''} selected
                      (first image is cover)
                    </p>
                    <div className="space-y-2">
                      {files.map((f, index) => (
                        <div
                          key={f.id}
                          className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg"
                        >
                          <div className="flex flex-col">
                            <button
                              onClick={() => moveFile(index, 'up')}
                              disabled={index === 0}
                              className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                            >
                              <GripVertical className="w-4 h-4" />
                            </button>
                          </div>
                          <img
                            src={f.preview}
                            alt=""
                            className="w-16 h-16 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-700 truncate">
                              {f.file.name}
                            </p>
                            {index === 0 && (
                              <span className="text-xs text-gray-500">Cover image</span>
                            )}
                          </div>
                          <button
                            onClick={() => removeFile(f.id)}
                            className="p-2 hover:bg-gray-200 rounded-lg text-gray-500 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right side - Caption and parsed data */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Caption</h3>
                <textarea
                  value={caption}
                  onChange={handleCaptionChange}
                  placeholder="Paste Instagram caption here..."
                  className="w-full h-48 px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
                />

                {/* Parsed preview */}
                {parsedData && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-xl">
                    <h4 className="font-medium text-gray-900 mb-3">
                      Parsed Data Preview
                    </h4>
                    <div className="space-y-3 text-sm">
                      {parsedData.last_shape && (
                        <div>
                          <span className="text-gray-500">Last Shape:</span>
                          <span className="ml-2 font-medium">{parsedData.last_shape}</span>
                        </div>
                      )}
                      {parsedData.style?.length > 0 && (
                        <div>
                          <span className="text-gray-500">Style:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {parsedData.style.map((s, i) => (
                              <span key={i} className="px-2 py-0.5 bg-gray-200 rounded text-xs">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {parsedData.materials?.length > 0 && (
                        <div>
                          <span className="text-gray-500">Materials:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {parsedData.materials.map((m, i) => (
                              <span key={i} className="px-2 py-0.5 bg-gray-200 rounded text-xs">
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {parsedData.colors?.length > 0 && (
                        <div>
                          <span className="text-gray-500">Colors:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {parsedData.colors.map((c, i) => (
                              <span key={i} className="px-2 py-0.5 bg-gray-200 rounded text-xs capitalize">
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {parsedData.keywords?.length > 0 && (
                        <div>
                          <span className="text-gray-500">Keywords:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {parsedData.keywords.slice(0, 8).map((k, i) => (
                              <span key={i} className="px-2 py-0.5 bg-gray-900 text-white rounded text-xs">
                                #{k}
                              </span>
                            ))}
                            {parsedData.keywords.length > 8 && (
                              <span className="text-xs text-gray-500">
                                +{parsedData.keywords.length - 8} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mt-4 flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-lg">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {!success && (
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
            <button
              onClick={() => { resetForm(); onClose(); }}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={files.length === 0 || uploading}
              className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload Shoe
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
