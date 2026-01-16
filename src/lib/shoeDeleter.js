import { supabase } from './supabase'

export async function deleteShoe(shoeId) {
  // 1. Fetch shoe with images to get all paths
  const { data: shoe, error: fetchError } = await supabase
    .from('shoes')
    .select('*, shoe_images(*)')
    .eq('id', shoeId)
    .single()

  if (fetchError) throw fetchError

  // 2. Collect all image paths to delete from storage
  const imagePaths = []

  if (shoe.cover_image_path && !shoe.cover_image_path.startsWith('http')) {
    imagePaths.push(shoe.cover_image_path)
  }

  if (shoe.shoe_images) {
    shoe.shoe_images.forEach(img => {
      if (img.image_path && !img.image_path.startsWith('http')) {
        imagePaths.push(img.image_path)
      }
    })
  }

  // 3. Delete from storage (ignore errors - files might not exist)
  if (imagePaths.length > 0) {
    await supabase.storage
      .from('shoe-images')
      .remove(imagePaths)
  }

  // 4. Delete from shoe_images table
  await supabase
    .from('shoe_images')
    .delete()
    .eq('shoe_id', shoeId)

  // 5. Delete from shoes table
  const { error: deleteError } = await supabase
    .from('shoes')
    .delete()
    .eq('id', shoeId)

  if (deleteError) throw deleteError

  return true
}
