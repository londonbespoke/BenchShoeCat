import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'

export function useShoes() {
  const [shoes, setShoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    types: [],
    lastShape: '',
    soleTypes: [],
    materials: [],
    colors: [],
    styles: []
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
    const types = new Set()
    const lastShapes = new Set()
    const soleTypes = new Set()
    const materials = new Set()
    const colors = new Set()
    const styles = new Set()

    shoes.forEach(shoe => {
      shoe.type?.forEach(t => types.add(t))
      if (shoe.last_shape) lastShapes.add(shoe.last_shape)
      shoe.sole_type?.forEach(st => soleTypes.add(st))
      shoe.materials?.forEach(m => materials.add(m))
      shoe.colors?.forEach(c => colors.add(c))
      shoe.style?.forEach(s => styles.add(s))
    })

    return {
      types: Array.from(types).sort(),
      lastShapes: Array.from(lastShapes).sort(),
      soleTypes: Array.from(soleTypes).sort(),
      materials: Array.from(materials).sort(),
      colors: Array.from(colors).sort(),
      styles: Array.from(styles).sort()
    }
  }, [shoes])

  // Filter shoes based on current filters
  const filteredShoes = useMemo(() => {
    return shoes.filter(shoe => {
      // Type filter
      if (filters.types.length > 0) {
        const hasMatchingType = shoe.type?.some(t =>
          filters.types.includes(t)
        )
        if (!hasMatchingType) return false
      }

      // Last shape filter
      if (filters.lastShape && shoe.last_shape !== filters.lastShape) {
        return false
      }

      // Sole type filter
      if (filters.soleTypes.length > 0) {
        const hasMatchingSoleType = shoe.sole_type?.some(st =>
          filters.soleTypes.includes(st)
        )
        if (!hasMatchingSoleType) return false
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

      // Style filter
      if (filters.styles.length > 0) {
        const hasMatchingStyle = shoe.style?.some(s =>
          filters.styles.includes(s)
        )
        if (!hasMatchingStyle) return false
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
      types: [],
      lastShape: '',
      soleTypes: [],
      materials: [],
      colors: [],
      styles: []
    })
  }

  const hasActiveFilters =
    filters.types.length > 0 ||
    filters.lastShape !== '' ||
    filters.soleTypes.length > 0 ||
    filters.materials.length > 0 ||
    filters.colors.length > 0 ||
    filters.styles.length > 0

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
