import { supabase } from './supabase'
import { parseCaption, formatParsedData } from './captionParser'

const CONCURRENT_LIMIT = 3

// Fetch existing ig_post_ids to skip duplicates
export async function getExistingPostIds() {
  const { data, error } = await supabase
    .from('shoes')
    .select('ig_post_id')
    .not('ig_post_id', 'is', null)

  if (error) throw error
  return new Set(data.map(d => d.ig_post_id))
}

// CORS proxy to bypass Instagram CDN restrictions
const CORS_PROXY = 'https://corsproxy.io/?'

// Download image from URL and return as blob
async function downloadImage(url) {
  // Use CORS proxy for Instagram CDN URLs
  const proxyUrl = url.includes('instagram') || url.includes('cdninstagram') || url.includes('fbcdn')
    ? `${CORS_PROXY}${encodeURIComponent(url)}`
    : url

  try {
    const response = await fetch(proxyUrl)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.blob()
  } catch (error) {
    console.warn('Failed to download image:', url, error.message)
    // Try alternative proxy if first fails
    try {
      const altProxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
      const altResponse = await fetch(altProxyUrl)
      if (!altResponse.ok) throw new Error(`HTTP ${altResponse.status}`)
      return await altResponse.blob()
    } catch (altError) {
      console.warn('Both proxies failed:', url)
      return null
    }
  }
}

// Upload image blob to Supabase storage
async function uploadImageToStorage(blob, postId, index) {
  if (!blob) return null

  const extension = blob.type.split('/')[1] || 'jpg'
  const fileName = `${postId}-${index}-${Date.now()}.${extension}`
  const filePath = `imports/${fileName}`

  const { error } = await supabase.storage
    .from('shoe-images')
    .upload(filePath, blob)

  if (error) throw error
  return filePath
}

// Process a single Instagram post
async function processPost(post, existingIds) {
  const postId = post.id || post.shortCode

  // Skip if already imported
  if (existingIds.has(postId)) {
    return { status: 'skipped', postId, reason: 'duplicate' }
  }

  try {
    // Get image URLs - handle different Apify output formats
    const imageUrls = []
    if (post.displayUrl) imageUrls.push(post.displayUrl)
    if (post.images && Array.isArray(post.images)) {
      post.images.forEach(img => {
        const url = typeof img === 'string' ? img : img.url || img.displayUrl
        if (url && !imageUrls.includes(url)) imageUrls.push(url)
      })
    }
    // Also check for sidecarImages (carousel posts)
    if (post.sidecarImages && Array.isArray(post.sidecarImages)) {
      post.sidecarImages.forEach(img => {
        const url = typeof img === 'string' ? img : img.url || img.displayUrl
        if (url && !imageUrls.includes(url)) imageUrls.push(url)
      })
    }

    if (imageUrls.length === 0) {
      return { status: 'failed', postId, reason: 'no images found' }
    }

    // Download and upload images
    const uploadedPaths = []
    for (let i = 0; i < imageUrls.length; i++) {
      const blob = await downloadImage(imageUrls[i])
      if (blob) {
        const path = await uploadImageToStorage(blob, postId, i)
        if (path) uploadedPaths.push(path)
      }
    }

    if (uploadedPaths.length === 0) {
      return { status: 'failed', postId, reason: 'failed to upload images' }
    }

    // Parse caption
    const caption = post.caption || ''
    const parsed = parseCaption(caption)
    const formattedData = formatParsedData(parsed)

    // Insert shoe record
    const shoeData = {
      ig_post_id: postId,
      cover_image_path: uploadedPaths[0],
      caption: caption || null,
      ...formattedData
    }

    const { data: shoe, error: insertError } = await supabase
      .from('shoes')
      .insert(shoeData)
      .select()
      .single()

    if (insertError) throw insertError

    // Insert additional images
    if (uploadedPaths.length > 1) {
      const imageRecords = uploadedPaths.slice(1).map((path, index) => ({
        shoe_id: shoe.id,
        image_path: path,
        position: index + 1
      }))

      const { error: imagesError } = await supabase
        .from('shoe_images')
        .insert(imageRecords)

      if (imagesError) console.warn('Failed to insert additional images:', imagesError)
    }

    return { status: 'success', postId, shoeId: shoe.id }
  } catch (error) {
    console.error('Error processing post:', postId, error)
    return { status: 'failed', postId, reason: error.message }
  }
}

// Main bulk import function
export async function runBulkImport(posts, onProgress) {
  const results = {
    total: posts.length,
    success: 0,
    skipped: 0,
    failed: 0,
    errors: []
  }

  // Get existing post IDs
  const existingIds = await getExistingPostIds()

  // Process in batches with concurrency control
  for (let i = 0; i < posts.length; i += CONCURRENT_LIMIT) {
    const batch = posts.slice(i, i + CONCURRENT_LIMIT)

    const batchResults = await Promise.all(
      batch.map(post => processPost(post, existingIds))
    )

    // Update results
    batchResults.forEach(result => {
      if (result.status === 'success') results.success++
      else if (result.status === 'skipped') results.skipped++
      else {
        results.failed++
        results.errors.push({ postId: result.postId, reason: result.reason })
      }
    })

    // Report progress
    const processed = Math.min(i + CONCURRENT_LIMIT, posts.length)
    onProgress?.({
      processed,
      total: posts.length,
      results: { ...results }
    })
  }

  return results
}

// Parse Apify JSON export - handles various formats
export function parseApifyExport(jsonData) {
  // If it's an array, use directly
  if (Array.isArray(jsonData)) {
    return jsonData
  }

  // If it has a 'posts' property
  if (jsonData.posts && Array.isArray(jsonData.posts)) {
    return jsonData.posts
  }

  // If it has a 'data' property
  if (jsonData.data && Array.isArray(jsonData.data)) {
    return jsonData.data
  }

  // If it's a single object, wrap in array
  if (jsonData.id || jsonData.shortCode) {
    return [jsonData]
  }

  throw new Error('Unrecognized JSON format')
}
