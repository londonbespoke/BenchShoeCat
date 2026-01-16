import { useState } from 'react'
import { Upload, Menu, X, Lock, LogOut, FileJson } from 'lucide-react'
import { useAdmin } from '../contexts/AdminContext'
import { ChangelogModal } from './ChangelogModal'

export function Header({ onUploadClick, onMenuClick, isMenuOpen, onAdminClick, onBulkImportClick }) {
  const { isAdmin, logout } = useAdmin()
  const [showChangelog, setShowChangelog] = useState(false)

  return (
    <>
    <header className="bg-gray-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 hover:bg-gray-800 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                <span className="text-gray-900 font-bold text-sm">LBC</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-semibold tracking-tight">
                    LBC Shoe Catalog
                  </h1>
                  <button
                    onClick={() => setShowChangelog(true)}
                    className="px-1.5 py-0.5 bg-gray-700 text-gray-300 text-xs rounded hover:bg-gray-600 transition-colors cursor-pointer"
                  >
                    v{__APP_VERSION__}
                  </button>
                </div>
                <p className="text-xs text-gray-400 hidden sm:block">
                  The London Bespoke Club
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin ? (
              <>
                <button
                  onClick={onBulkImportClick}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  title="Bulk Import from Apify"
                >
                  <FileJson className="w-4 h-4" />
                  <span className="hidden sm:inline">Bulk Import</span>
                </button>
                <button
                  onClick={onUploadClick}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors font-medium text-sm"
                >
                  <Upload className="w-4 h-4" />
                  <span className="hidden sm:inline">Upload Shoes</span>
                  <span className="sm:hidden">Upload</span>
                </button>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Exit Admin</span>
                </button>
              </>
            ) : (
              <button
                onClick={onAdminClick}
                className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                title="Admin Login"
              >
                <Lock className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>

    <ChangelogModal
      isOpen={showChangelog}
      onClose={() => setShowChangelog(false)}
    />
    </>
  )
}
