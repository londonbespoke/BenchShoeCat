import { useState } from 'react'
import { Header } from './components/Header'
import { FilterSidebar } from './components/FilterSidebar'
import { Gallery } from './components/Gallery'
import { DetailModal } from './components/DetailModal'
import { UploadInterface } from './components/UploadInterface'
import { AdminLoginModal } from './components/AdminLoginModal'
import { DeleteConfirmModal } from './components/DeleteConfirmModal'
import { BulkImportInterface } from './components/BulkImportInterface'
import { AdminProvider } from './contexts/AdminContext'
import { useShoes } from './hooks/useShoes'

function App() {
  const [selectedShoe, setSelectedShoe] = useState(null)
  const [showUpload, setShowUpload] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showAdminLogin, setShowAdminLogin] = useState(false)
  const [showBulkImport, setShowBulkImport] = useState(false)
  const [shoeToDelete, setShoeToDelete] = useState(null)

  const handleDeleteClick = (shoe) => {
    setSelectedShoe(null) // Close detail modal if open
    setShoeToDelete(shoe)
  }

  const {
    shoes,
    allShoes,
    loading,
    error,
    filters,
    filterOptions,
    updateFilter,
    toggleArrayFilter,
    clearFilters,
    hasActiveFilters,
    refetch
  } = useShoes()

  return (
    <AdminProvider>
    <div className="min-h-screen bg-gray-50">
      <Header
        onUploadClick={() => setShowUpload(true)}
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        isMenuOpen={sidebarOpen}
        onAdminClick={() => setShowAdminLogin(true)}
        onBulkImportClick={() => setShowBulkImport(true)}
      />

      <div className="flex">
        <FilterSidebar
          filters={filters}
          filterOptions={filterOptions}
          onToggleFilter={toggleArrayFilter}
          onUpdateFilter={updateFilter}
          onClearFilters={clearFilters}
          hasActiveFilters={hasActiveFilters}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          totalCount={allShoes.length}
          filteredCount={shoes.length}
        />

        <main className="flex-1 p-6 lg:ml-0">
          <div className="max-w-7xl mx-auto">
            <Gallery
              shoes={shoes}
              loading={loading}
              error={error}
              onShoeClick={setSelectedShoe}
              onDeleteClick={handleDeleteClick}
            />
          </div>
        </main>
      </div>

      {/* Detail Modal */}
      {selectedShoe && (
        <DetailModal
          shoe={selectedShoe}
          onClose={() => setSelectedShoe(null)}
          onDelete={handleDeleteClick}
          onUpdated={refetch}
        />
      )}

      {/* Upload Interface */}
      <UploadInterface
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onSuccess={refetch}
      />

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
      />

      {/* Delete Confirm Modal */}
      <DeleteConfirmModal
        shoe={shoeToDelete}
        onClose={() => setShoeToDelete(null)}
        onDeleted={refetch}
      />

      {/* Bulk Import Interface */}
      <BulkImportInterface
        isOpen={showBulkImport}
        onClose={() => setShowBulkImport(false)}
        onSuccess={refetch}
      />
    </div>
    </AdminProvider>
  )
}

export default App
