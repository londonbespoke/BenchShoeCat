import { X, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

function FilterSection({ title, children, defaultOpen = true }) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-gray-200 pb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full py-2 text-left"
      >
        <span className="font-medium text-gray-900">{title}</span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        )}
      </button>
      {isOpen && <div className="mt-2">{children}</div>}
    </div>
  )
}

function CheckboxGroup({ options, selected, onToggle, maxVisible = 6 }) {
  const [showAll, setShowAll] = useState(false)
  const visibleOptions = showAll ? options : options.slice(0, maxVisible)
  const hasMore = options.length > maxVisible

  return (
    <div className="space-y-2">
      {visibleOptions.map(option => (
        <label
          key={option}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <input
            type="checkbox"
            checked={selected.includes(option)}
            onChange={() => onToggle(option)}
            className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
          />
          <span className="text-sm text-gray-700 group-hover:text-gray-900 capitalize">
            {option}
          </span>
        </label>
      ))}
      {hasMore && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="text-sm text-gray-500 hover:text-gray-900 mt-1"
        >
          {showAll ? 'Show less' : `Show ${options.length - maxVisible} more`}
        </button>
      )}
    </div>
  )
}

export function FilterSidebar({
  filters,
  filterOptions,
  onToggleFilter,
  onUpdateFilter,
  onClearFilters,
  hasActiveFilters,
  isOpen,
  onClose,
  totalCount,
  filteredCount
}) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-16 left-0 h-[calc(100vh-4rem)] w-80 bg-white border-r border-gray-200
          transform transition-transform duration-300 z-40
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          overflow-y-auto
        `}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold text-gray-900">Filters</h2>
              <p className="text-sm text-gray-500">
                Showing {filteredCount} of {totalCount} shoes
              </p>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="w-full mb-6 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Clear all filters
            </button>
          )}

          {/* Type Filter */}
          {filterOptions.types.length > 0 && (
            <FilterSection title="Type">
              <CheckboxGroup
                options={filterOptions.types}
                selected={filters.types}
                onToggle={value => onToggleFilter('types', value)}
              />
            </FilterSection>
          )}

          {/* Last Shape Filter */}
          {filterOptions.lastShapes.length > 0 && (
            <FilterSection title="Last Shape">
              <select
                value={filters.lastShape}
                onChange={e => onUpdateFilter('lastShape', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              >
                <option value="">All last shapes</option>
                {filterOptions.lastShapes.map(shape => (
                  <option key={shape} value={shape}>
                    Last {shape}
                  </option>
                ))}
              </select>
            </FilterSection>
          )}

          {/* Sole Type Filter */}
          {filterOptions.soleTypes.length > 0 && (
            <FilterSection title="Sole Type">
              <CheckboxGroup
                options={filterOptions.soleTypes}
                selected={filters.soleTypes}
                onToggle={value => onToggleFilter('soleTypes', value)}
              />
            </FilterSection>
          )}

          {/* Material Filter */}
          {filterOptions.materials.length > 0 && (
            <FilterSection title="Material">
              <CheckboxGroup
                options={filterOptions.materials}
                selected={filters.materials}
                onToggle={value => onToggleFilter('materials', value)}
              />
            </FilterSection>
          )}

          {/* Colour Filter */}
          {filterOptions.colors.length > 0 && (
            <FilterSection title="Colour">
              <CheckboxGroup
                options={filterOptions.colors}
                selected={filters.colors}
                onToggle={value => onToggleFilter('colors', value)}
              />
            </FilterSection>
          )}

          {/* Style Filter */}
          {filterOptions.styles.length > 0 && (
            <FilterSection title="Style">
              <CheckboxGroup
                options={filterOptions.styles}
                selected={filters.styles}
                onToggle={value => onToggleFilter('styles', value)}
              />
            </FilterSection>
          )}
        </div>
      </aside>
    </>
  )
}
