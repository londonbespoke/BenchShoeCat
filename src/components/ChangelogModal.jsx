import { X } from 'lucide-react'

const changelog = [
  {
    version: '1.1.0',
    date: '2026-01-16',
    changes: [
      'Overhauled filter system with new filter order',
      'Added Type filter (multi-select)',
      'Added Sole Type filter (multi-select)',
      'Removed Keywords search',
      'Renamed Materials to Material, Colors to Colour',
      'Filter order: Type, Last Shape, Sole Type, Material, Colour, Style'
    ]
  },
  {
    version: '1.0.3',
    date: '2026-01-16',
    changes: [
      'Added clickable version badge with changelog popup',
      'Changelog shows version history with dates and changes'
    ]
  },
  {
    version: '1.0.2',
    date: '2026-01-16',
    changes: [
      'Updated lightbox arrow colors to teal for consistency'
    ]
  },
  {
    version: '1.0.1',
    date: '2026-01-16',
    changes: [
      'Changed carousel navigation arrows to teal (#14a3c7)',
      'Improved arrow visibility on white backgrounds'
    ]
  },
  {
    version: '1.0.0',
    date: '2026-01-16',
    changes: [
      'Initial release',
      'Shoe catalog with filtering by style, materials, colors',
      'Image carousel with lightbox zoom',
      'Admin mode with login protection',
      'Bulk import from Apify Instagram scraper',
      'Edit shoe metadata (admin only)',
      'Delete shoes (admin only)',
      'Deployed to Netlify'
    ]
  }
]

export function ChangelogModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Changelog</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
          <div className="space-y-6">
            {changelog.map((release, idx) => (
              <div key={release.version} className={idx !== 0 ? 'pt-6 border-t border-gray-200' : ''}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2 py-1 bg-gray-900 text-white text-sm font-medium rounded">
                    v{release.version}
                  </span>
                  <span className="text-sm text-gray-500">{release.date}</span>
                </div>
                <ul className="space-y-1 ml-1">
                  {release.changes.map((change, i) => (
                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-gray-400 mt-1">•</span>
                      <span>{change}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
