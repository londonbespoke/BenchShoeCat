// Common colors to detect in captions
const COLORS = [
  'black', 'brown', 'tan', 'cognac', 'burgundy', 'oxblood', 'navy', 'blue',
  'green', 'olive', 'gray', 'grey', 'white', 'cream', 'beige', 'camel',
  'chestnut', 'mahogany', 'walnut', 'oak', 'cherry', 'wine', 'bordeaux',
  'chocolate', 'espresso', 'coffee', 'saddle', 'honey', 'amber', 'rust',
  'copper', 'bronze', 'gold', 'silver', 'natural', 'nude', 'taupe'
]

// Common leather types and materials
const MATERIALS = [
  'calf', 'calfskin', 'cordovan', 'shell cordovan', 'suede', 'nubuck',
  'patent', 'grain', 'pebble grain', 'scotch grain', 'box calf',
  'museum calf', 'hatch grain', 'crust', 'aniline', 'full grain',
  'top grain', 'split leather', 'crocodile', 'alligator', 'ostrich',
  'lizard', 'snake', 'exotic', 'canvas', 'linen', 'tweed', 'velvet'
]

export function parseCaption(caption) {
  if (!caption) {
    return {
      last_shape: null,
      style: [],
      materials: [],
      colors: [],
      keywords: []
    }
  }

  const result = {
    last_shape: null,
    style: [],
    materials: [],
    colors: [],
    keywords: []
  }

  // Normalize caption - handle both full-width and half-width colons
  const normalizedCaption = caption.replace(/：/g, ':')
  const lines = normalizedCaption.split('\n')

  for (const line of lines) {
    const trimmedLine = line.trim().toLowerCase()

    // Parse Last/last_shape
    if (trimmedLine.startsWith('last:') || trimmedLine.startsWith('last :')) {
      const value = line.split(/[:：]/)[1]?.trim()
      if (value) {
        result.last_shape = value
      }
    }

    // Parse Style
    if (trimmedLine.startsWith('style:') || trimmedLine.startsWith('style :')) {
      const value = line.split(/[:：]/)[1]?.trim()
      if (value) {
        // Split by common delimiters and clean up
        const styles = value.split(/[,/&]/).map(s => s.trim()).filter(Boolean)
        if (styles.length > 0) {
          result.style = styles
        } else {
          result.style = [value]
        }
      }
    }

    // Parse Upper/Materials
    if (trimmedLine.startsWith('upper:') || trimmedLine.startsWith('upper :') ||
        trimmedLine.startsWith('material:') || trimmedLine.startsWith('materials:')) {
      const value = line.split(/[:：]/)[1]?.trim()
      if (value) {
        const materials = extractMaterials(value)
        result.materials = materials.length > 0 ? materials : [value]

        // Also extract colors from upper field
        const colorsFromUpper = extractColors(value)
        result.colors = [...new Set([...result.colors, ...colorsFromUpper])]
      }
    }
  }

  // Extract hashtags as keywords
  const hashtagRegex = /#[\w\u4e00-\u9fff]+/g
  const hashtags = caption.match(hashtagRegex) || []
  result.keywords = hashtags.map(tag => tag.slice(1).toLowerCase())

  // Extract colors from entire caption if not found yet
  if (result.colors.length === 0) {
    result.colors = extractColors(caption)
  }

  // Extract materials from entire caption if not found yet
  if (result.materials.length === 0) {
    result.materials = extractMaterials(caption)
  }

  return result
}

function extractColors(text) {
  const lowerText = text.toLowerCase()
  const foundColors = []

  for (const color of COLORS) {
    // Use word boundary matching to avoid partial matches
    const regex = new RegExp(`\\b${color}\\b`, 'i')
    if (regex.test(lowerText)) {
      foundColors.push(color)
    }
  }

  return [...new Set(foundColors)]
}

function extractMaterials(text) {
  const lowerText = text.toLowerCase()
  const foundMaterials = []

  for (const material of MATERIALS) {
    const regex = new RegExp(`\\b${material.replace(/\s+/g, '\\s+')}\\b`, 'i')
    if (regex.test(lowerText)) {
      foundMaterials.push(material)
    }
  }

  return [...new Set(foundMaterials)]
}

export function formatParsedData(parsed) {
  return {
    last_shape: parsed.last_shape,
    style: parsed.style.length > 0 ? parsed.style : null,
    materials: parsed.materials.length > 0 ? parsed.materials : null,
    colors: parsed.colors.length > 0 ? parsed.colors : null,
    keywords: parsed.keywords.length > 0 ? parsed.keywords : null
  }
}
