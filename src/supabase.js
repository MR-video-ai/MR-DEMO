import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qptfsaxmbdkicabgnfem.supabase.co'

const supabaseKey = 'sb_publishable_qXJ2c7-Aee1biYyrABo_oA_SFiADRdp'

export const supabase = createClient(supabaseUrl, supabaseKey)
