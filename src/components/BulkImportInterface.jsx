import { useState, useCallback } from 'react'
import { X, Upload, FileJson, Loader2, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react'
import { runBulkImport, parseApifyExport } from '../lib/bulkImporter'

export function BulkImportInterface({ isOpen, onClose, onSuccess }) {
  const [file, setFile] = useState(null)
  const [parsedPosts, setParsedPosts] = useState([])
  const [parseError, setParseError] = useState(null)
  const [importStatus, setImportStatus] = useState('idle') // idle, importing, complete
  const [progress, setProgress] = useState({ processed: 0, total: 0, results: null })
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
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile?.type === 'application/json' || droppedFile?.name.endsWith('.json')) {
      handleFile(droppedFile)
    } else {
      setParseError('Please drop a JSON file')
    }
  }, [])

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      handleFile(selectedFile)
    }
  }

  const handleFile = async (file) => {
    setFile(file)
    setParseError(null)
    setParsedPosts([])

    try {
      const text = await file.text()
      const json = JSON.parse(text)
      const posts = parseApifyExport(json)

      if (posts.length === 0) {
        setParseError('No posts found in the file')
        return
      }

      setParsedPosts(posts)
    } catch (error) {
      setParseError(`Failed to parse JSON: ${error.message}`)
    }
  }

  const handleImport = async () => {
    if (parsedPosts.length === 0) return

    setImportStatus('importing')
    setProgress({ processed: 0, total: parsedPosts.length, results: null })

    try {
      const results = await runBulkImport(parsedPosts, (progressUpdate) => {
        setProgress(progressUpdate)
      })

      setProgress(prev => ({ ...prev, results }))
      setImportStatus('complete')
    } catch (error) {
      setParseError(`Import failed: ${error.message}`)
      setImportStatus('idle')
    }
  }

  const handleClose = () => {
    if (importStatus === 'importing') return // Don't close during import

    setFile(null)
    setParsedPosts([])
    setParseError(null)
    setImportStatus('idle')
    setProgress({ processed: 0, total: 0, results: null })

    if (importStatus === 'complete' && progress.results?.success > 0) {
      onSuccess?.()
    }
    onClose()
  }

  if (!isOpen) return null

  const progressPercent = progress.total > 0
    ? Math.round((progress.processed / progress.total) * 100)
    : 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <FileJson className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">Bulk Import from Apify</h2>
          </div>
          <button
            onClick={handleClose}
            disabled={importStatus === 'importing'}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {importStatus === 'complete' ? (
            // Complete state
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Import Complete</h3>
              <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto mt-6">
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-green-600">{progress.results?.success || 0}</p>
                  <p className="text-sm text-green-700">Imported</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-yellow-600">{progress.results?.skipped || 0}</p>
                  <p className="text-sm text-yellow-700">Skipped</p>
                </div>
                <div className="bg-red-50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-red-600">{progress.results?.failed || 0}</p>
                  <p className="text-sm text-red-700">Failed</p>
                </div>
              </div>

              {progress.results?.errors?.length > 0 && (
                <div className="mt-6 text-left">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Errors:</h4>
                  <div className="max-h-32 overflow-y-auto bg-gray-50 rounded-lg p-3">
                    {progress.results.errors.slice(0, 10).map((err, i) => (
                      <p key={i} className="text-xs text-red-600 mb-1">
                        {err.postId}: {err.reason}
                      </p>
                    ))}
                    {progress.results.errors.length > 10 && (
                      <p className="text-xs text-gray-500">
                        ... and {progress.results.errors.length - 10} more
                      </p>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={handleClose}
                className="mt-6 px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          ) : importStatus === 'importing' ? (
            // Importing state
            <div className="text-center py-8">
              <Loader2 className="w-12 h-12 animate-spin text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Importing...</h3>
              <p className="text-gray-500 mb-4">
                {progress.processed} of {progress.total} posts processed
              </p>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                <div
                  className="bg-gray-900 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {progress.results && (
                <div className="flex justify-center gap-6 text-sm">
                  <span className="text-green-600">{progress.results.success} imported</span>
                  <span className="text-yellow-600">{progress.results.skipped} skipped</span>
                  <span className="text-red-600">{progress.results.failed} failed</span>
                </div>
              )}

              <p className="text-xs text-gray-400 mt-4">
                Please don't close this window
              </p>
            </div>
          ) : (
            // Idle state - file upload
            <>
              {/* Drop zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  border-2 border-dashed rounded-xl p-8 text-center transition-colors mb-4
                  ${dragOver
                    ? 'border-gray-900 bg-gray-50'
                    : 'border-gray-300 hover:border-gray-400'
                  }
                `}
              >
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">
                  Drag and drop your Apify JSON export here
                </p>
                <p className="text-sm text-gray-400 mb-4">or</p>
                <label className="inline-block px-4 py-2 bg-gray-900 text-white rounded-lg cursor-pointer hover:bg-gray-800 transition-colors">
                  Browse Files
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Parse error */}
              {parseError && (
                <div className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-lg mb-4">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{parseError}</p>
                </div>
              )}

              {/* File preview */}
              {file && parsedPosts.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {parsedPosts.length} posts found
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setFile(null)
                        setParsedPosts([])
                      }}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      Remove
                    </button>
                  </div>

                  {/* Preview of first few posts */}
                  <div className="border-t border-gray-200 pt-3 mt-3">
                    <p className="text-xs text-gray-500 mb-2">Preview (first 3 posts):</p>
                    <div className="space-y-2">
                      {parsedPosts.slice(0, 3).map((post, i) => (
                        <div key={i} className="text-xs bg-white rounded p-2">
                          <p className="font-medium text-gray-700 truncate">
                            ID: {post.id || post.shortCode || 'unknown'}
                          </p>
                          <p className="text-gray-500 truncate">
                            {post.caption?.substring(0, 100) || 'No caption'}...
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Warning about CORS */}
                  <div className="flex items-start gap-2 mt-4 p-3 bg-yellow-50 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-yellow-700">
                      Some images may fail to download due to Instagram's CORS policy.
                      These posts will be skipped but can be uploaded manually later.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {importStatus === 'idle' && parsedPosts.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Import {parsedPosts.length} Posts
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
