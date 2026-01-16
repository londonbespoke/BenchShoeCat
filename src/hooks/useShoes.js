import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'

export function useShoes() {
  const [shoes, setShoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    styles: [],
    materials: [],
    colors: [],
    lastShape: '',
    keywords: ''
  })

  // Fetch all shoes with their images
  const fetchShoes = async () => {
    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('shoes')
        .select(`
          *,
          shoe_images!shoe_images_shoe_id_fkey (
            id,
            image_path,
            position
          )
        `)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      // Sort shoe_images by position
      const shoesWithSortedImages = data?.map(shoe => ({
        ...shoe,
        shoe_images: shoe.shoe_images?.sort((a, b) => a.position - b.position) || []
      }))

      setShoes(shoesWithSortedImages || [])
    } catch (err) {
      console.error('Error fetching shoes:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchShoes()
  }, [])

  // Get unique filter options from the data
  const filterOptions = useMemo(() => {
    const styles = new Set()
    const materials = new Set()
    const colors = new Set()
    const lastShapes = new Set()

    shoes.forEach(shoe => {
      shoe.style?.forEach(s => styles.add(s))
      shoe.materials?.forEach(m => materials.add(m))
      shoe.colors?.forEach(c => colors.add(c))
      if (shoe.last_shape) lastShapes.add(shoe.last_shape)
    })

    return {
      styles: Array.from(styles).sort(),
      materials: Array.from(materials).sort(),
      colors: Array.from(colors).sort(),
      lastShapes: Array.from(lastShapes).sort()
    }
  }, [shoes])

  // Filter shoes based on current filters
  const filteredShoes = useMemo(() => {
    return shoes.filter(shoe => {
      // Style filter
      if (filters.styles.length > 0) {
        const hasMatchingStyle = shoe.style?.some(s =>
          filters.styles.includes(s)
        )
        if (!hasMatchingStyle) return false
      }

      // Materials filter
      if (filters.materials.length > 0) {
        const hasMatchingMaterial = shoe.materials?.some(m =>
          filters.materials.includes(m)
        )
        if (!hasMatchingMaterial) return false
      }

      // Colors filter
      if (filters.colors.length > 0) {
        const hasMatchingColor = shoe.colors?.some(c =>
          filters.colors.includes(c)
        )
        if (!hasMatchingColor) return false
      }

      // Last shape filter
      if (filters.lastShape && shoe.last_shape !== filters.lastShape) {
        return false
      }

      // Keywords search
      if (filters.keywords) {
        const searchTerm = filters.keywords.toLowerCase()
        const inCaption = shoe.caption?.toLowerCase().includes(searchTerm)
        const inKeywords = shoe.keywords?.some(k =>
          k.toLowerCase().includes(searchTerm)
        )
        const inStyle = shoe.style?.some(s =>
          s.toLowerCase().includes(searchTerm)
        )
        const inMaterials = shoe.materials?.some(m =>
          m.toLowerCase().includes(searchTerm)
        )

        if (!inCaption && !inKeywords && !inStyle && !inMaterials) {
          return false
        }
      }

      return true
    })
  }, [shoes, filters])

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const toggleArrayFilter = (key, value) => {
    setFilters(prev => {
      const current = prev[key]
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value]
      return { ...prev, [key]: updated }
    })
  }

  const clearFilters = () => {
    setFilters({
      styles: [],
      materials: [],
      colors: [],
      lastShape: '',
      keywords: ''
    })
  }

  const hasActiveFilters =
    filters.styles.length > 0 ||
    filters.materials.length > 0 ||
    filters.colors.length > 0 ||
    filters.lastShape !== '' ||
    filters.keywords !== ''

  return {
    shoes: filteredShoes,
    allShoes: shoes,
    loading,
    error,
    filters,
    filterOptions,
    updateFilter,
    toggleArrayFilter,
    clearFilters,
    hasActiveFilters,
    refetch: fetchShoes
  }
}
