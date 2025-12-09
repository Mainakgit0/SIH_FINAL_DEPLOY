import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = 'https://xsvughzdlsbzalppjysm.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Key exists:', !!supabaseAnonKey && supabaseAnonKey.length > 10);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface DbUser {
  id: string;
  username: string;
  password_hash: string;
  role: 'admin' | 'supervisor' | 'analyst' | 'field_personnel';
  name: string;
  email: string;
  phone?: string;
  region?: string;
  created_at: string;
  updated_at: string;
}

export interface DbSite {
  id: string;
  site_id: string;
  name: string;
  river: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  warning_level: number;
  danger_level: number;
  status: 'active' | 'inactive' | 'maintenance';
  created_at: string;
}

export interface DbReading {
  id: string;
  site_id: string;
  level: number;
  status: 'normal' | 'warning' | 'critical';
  source: 'sensor' | 'public';
  submitter_name?: string;
  recorded_at: string;
  created_at: string;
}

export interface DbSubmission {
  id: string;
  submitter_name: string;
  phone: string;
  site_id: string;
  detected_level: number;
  reported_level?: number;
  location_match: boolean;
  distance?: number;
  status: 'pending' | 'approved' | 'rejected';
  has_photo: boolean;
  photo_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface DbAllocation {
  id: string;
  person_name: string;
  phone: string;
  site_id: string;
  assigned_by: string;
  assigned_date: string;
  due_date: string;
  status: 'pending' | 'completed' | 'overdue';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface DbAlert {
  id: string;
  site_id: string;
  type: 'warning' | 'critical' | 'info';
  message: string;
  is_read: boolean;
  created_at: string;
}

// Test connection function
export async function testConnection(): Promise<boolean> {
  try {
    const { data, error } = await supabase.from('users').select('*').limit(1);
    console.log('Connection test - Data:', data, 'Error:', error);
    return !error;
  } catch (e) {
    console.error('Connection test failed:', e);
    return false;
  }
}
