import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://bfwwpfyxgjcieyekhfnu.supabase.co"
const supabaseAnonKey = "sb_publishable_zwXzAuSnHn2QhtFsyA1Ijg_AYh1Cjjp"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)