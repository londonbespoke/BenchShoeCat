import { supabase } from './supabase'

export async function updateShoe(shoeId, updates) {
  const { data, error } = await supabase
    .from('shoes')
    .update({
      style: updates.style || null,
      materials: updates.materials || null,
      colors: updates.colors || null,
      keywords: updates.keywords || null,
      last_shape: updates.last_shape || null,
      caption: updates.caption || null
    })
    .eq('id', shoeId)
    .select()
    .single()

  if (error) throw error
  return data
}
