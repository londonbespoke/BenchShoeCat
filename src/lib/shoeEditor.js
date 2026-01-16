import { supabase } from './supabase'

export async function updateShoe(shoeId, updates) {
  const { data, error } = await supabase
    .from('shoes')
    .update({
      type: updates.type || null,
      last_shape: updates.last_shape || null,
      sole_type: updates.sole_type || null,
      materials: updates.materials || null,
      colors: updates.colors || null,
      style: updates.style || null,
      keywords: updates.keywords || null,
      caption: updates.caption || null
    })
    .eq('id', shoeId)
    .select()
    .single()

  if (error) throw error
  return data
}
