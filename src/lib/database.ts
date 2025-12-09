import { supabase, DbUser, DbSite, DbReading, DbSubmission, DbAllocation, DbAlert } from './supabase';

// ============ USER SERVICES ============
export const userService = {
  async authenticate(username: string, password: string): Promise<DbUser | null> {
    console.log('Authenticating user:', username);
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .eq('password_hash', password)
      .single();
    
    console.log('Auth result:', { data, error });
    if (error || !data) return null;
    return data as DbUser;
  },

  async getAll(): Promise<DbUser[]> {
    console.log('Fetching all users...');
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    console.log('Users result:', { data, error });
    if (error) throw error;
    return (data || []) as DbUser[];
  },

  async create(user: Omit<DbUser, 'id' | 'created_at' | 'updated_at'>): Promise<DbUser> {
    console.log('Creating user:', user);
    const { data, error } = await supabase
      .from('users')
      .insert([user])
      .select()
      .single();
    
    console.log('Create user result:', { data, error });
    if (error) throw error;
    return data as DbUser;
  },

  async update(id: string, updates: Partial<DbUser>): Promise<DbUser> {
    const { data, error } = await supabase
      .from('users')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data as DbUser;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// ============ SITE SERVICES ============
export const siteService = {
  async getAll(): Promise<DbSite[]> {
    console.log('Fetching all sites...');
    const { data, error } = await supabase
      .from('sites')
      .select('*')
      .order('name');
    
    console.log('Sites result:', { data, error });
    if (error) throw error;
    return (data || []) as DbSite[];
  },

  async getById(siteId: string): Promise<DbSite | null> {
    const { data, error } = await supabase
      .from('sites')
      .select('*')
      .eq('site_id', siteId)
      .single();
    
    if (error) return null;
    return data as DbSite;
  },

  async create(site: Omit<DbSite, 'id' | 'created_at'>): Promise<DbSite> {
    console.log('Creating site:', site);
    const { data, error } = await supabase
      .from('sites')
      .insert([site])
      .select()
      .single();
    
    console.log('Create site result:', { data, error });
    if (error) throw error;
    return data as DbSite;
  },

  async update(siteId: string, updates: Partial<DbSite>): Promise<DbSite> {
    const { data, error } = await supabase
      .from('sites')
      .update(updates)
      .eq('site_id', siteId)
      .select()
      .single();
    
    if (error) throw error;
    return data as DbSite;
  },

  async delete(siteId: string): Promise<void> {
    const { error } = await supabase
      .from('sites')
      .delete()
      .eq('site_id', siteId);
    
    if (error) throw error;
  }
};

// ============ READING SERVICES ============
export const readingService = {
  async getRecent(limit: number = 10): Promise<DbReading[]> {
    console.log('Fetching recent readings...');
    const { data, error } = await supabase
      .from('readings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    
    console.log('Readings result:', { data, error });
    if (error) throw error;
    return (data || []) as DbReading[];
  },

  async getBySite(siteId: string, limit: number = 50): Promise<DbReading[]> {
    const { data, error } = await supabase
      .from('readings')
      .select('*')
      .eq('site_id', siteId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return (data || []) as DbReading[];
  },

  async create(reading: Omit<DbReading, 'id' | 'created_at'>): Promise<DbReading> {
    console.log('Creating reading:', reading);
    const { data, error } = await supabase
      .from('readings')
      .insert([reading])
      .select()
      .single();
    
    console.log('Create reading result:', { data, error });
    if (error) throw error;
    return data as DbReading;
  },

  async getStats(): Promise<{ normal: number; warning: number; critical: number }> {
    const { data, error } = await supabase
      .from('readings')
      .select('status')
      .order('created_at', { ascending: false })
      .limit(100);
    
    if (error) throw error;
    
    const stats = { normal: 0, warning: 0, critical: 0 };
    data?.forEach(r => {
      if (r.status in stats) stats[r.status as keyof typeof stats]++;
    });
    return stats;
  }
};

// ============ PUBLIC SUBMISSION SERVICES (for public_submissions table) ============
// Schema: id (serial), site_id (int), water_level, latitude, longitude, submitter_name, 
// submitter_email, submitter_phone, photo_url, status (enum), notes, submitted_at
export interface DbPublicSubmission {
  id: number;
  site_id: number | null;
  water_level: number;
  temperature: number | null;
  latitude: number;
  longitude: number;
  location_accuracy: number | null;
  submitter_name: string | null;
  submitter_email: string | null;
  submitter_phone: string | null;
  photo_url: string | null;
  photo_thumbnail_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  notes: string | null;
  review_notes: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: number | null;
}

export const publicSubmissionService = {
  async getAll(): Promise<DbPublicSubmission[]> {
    console.log('Fetching all public submissions...');
    const { data, error } = await supabase
      .from('public_submissions')
      .select('*')
      .order('submitted_at', { ascending: false });
    
    console.log('Public submissions result:', { data, error });
    if (error) throw error;
    return (data || []) as DbPublicSubmission[];
  },

  async getByStatus(status: DbPublicSubmission['status']): Promise<DbPublicSubmission[]> {
    const { data, error } = await supabase
      .from('public_submissions')
      .select('*')
      .eq('status', status)
      .order('submitted_at', { ascending: false });
    
    if (error) throw error;
    return (data || []) as DbPublicSubmission[];
  },

  async create(submission: Omit<DbPublicSubmission, 'id' | 'submitted_at' | 'reviewed_at'>): Promise<DbPublicSubmission> {
    console.log('Creating public submission:', submission);
    const { data, error } = await supabase
      .from('public_submissions')
      .insert([submission])
      .select()
      .single();
    
    console.log('Create public submission result:', { data, error });
    if (error) throw error;
    return data as DbPublicSubmission;
  },

  async updateStatus(id: number, status: DbPublicSubmission['status'], reviewedBy?: number): Promise<DbPublicSubmission> {
    console.log('Updating public submission status:', id, status);
    const { data, error } = await supabase
      .from('public_submissions')
      .update({ 
        status, 
        reviewed_at: new Date().toISOString(),
        reviewed_by: reviewedBy || null
      })
      .eq('id', id)
      .select()
      .single();
    
    console.log('Update public submission result:', { data, error });
    if (error) throw error;
    return data as DbPublicSubmission;
  },

  async approve(id: number, reviewedBy?: number): Promise<DbPublicSubmission> {
    return this.updateStatus(id, 'approved', reviewedBy);
  },

  async reject(id: number, reviewedBy?: number): Promise<DbPublicSubmission> {
    return this.updateStatus(id, 'rejected', reviewedBy);
  }
};

// ============ FIELD PERSONNEL SUBMISSION SERVICES (for submissions table) ============
export const submissionService = {
  async getAll(): Promise<DbSubmission[]> {
    console.log('Fetching all field submissions...');
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .order('created_at', { ascending: false });
    
    console.log('Field submissions result:', { data, error });
    if (error) throw error;
    return (data || []) as DbSubmission[];
  },

  async getByStatus(status: DbSubmission['status']): Promise<DbSubmission[]> {
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return (data || []) as DbSubmission[];
  },

  async create(submission: Omit<DbSubmission, 'id' | 'created_at' | 'updated_at'>): Promise<DbSubmission> {
    console.log('Creating field submission:', submission);
    const { data, error } = await supabase
      .from('submissions')
      .insert([submission])
      .select()
      .single();
    
    console.log('Create field submission result:', { data, error });
    if (error) throw error;
    return data as DbSubmission;
  },

  async updateStatus(id: string, status: DbSubmission['status']): Promise<DbSubmission> {
    console.log('Updating field submission status:', id, status);
    const { data, error } = await supabase
      .from('submissions')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    console.log('Update field submission result:', { data, error });
    if (error) throw error;
    return data as DbSubmission;
  },

  async approve(id: string): Promise<DbSubmission> {
    return this.updateStatus(id, 'approved');
  },

  async reject(id: string): Promise<DbSubmission> {
    return this.updateStatus(id, 'rejected');
  }
};

// ============ ALLOCATION SERVICES ============
export const allocationService = {
  async getAll(): Promise<DbAllocation[]> {
    console.log('Fetching all allocations...');
    const { data, error } = await supabase
      .from('allocations')
      .select('*')
      .order('created_at', { ascending: false });
    
    console.log('Allocations result:', { data, error });
    if (error) throw error;
    return (data || []) as DbAllocation[];
  },

  async create(allocation: Omit<DbAllocation, 'id' | 'created_at' | 'updated_at'>): Promise<DbAllocation> {
    console.log('Creating allocation:', allocation);
    const { data, error } = await supabase
      .from('allocations')
      .insert([allocation])
      .select()
      .single();
    
    console.log('Create allocation result:', { data, error });
    if (error) throw error;
    return data as DbAllocation;
  },

  async updateStatus(id: string, status: DbAllocation['status']): Promise<DbAllocation> {
    const { data, error } = await supabase
      .from('allocations')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data as DbAllocation;
  },

  async delete(id: string): Promise<void> {
    console.log('Deleting allocation:', id);
    const { error } = await supabase
      .from('allocations')
      .delete()
      .eq('id', id);
    
    console.log('Delete allocation result:', { error });
    if (error) throw error;
  }
};

// ============ ALERT SERVICES ============
export const alertService = {
  async getAll(): Promise<DbAlert[]> {
    console.log('Fetching all alerts...');
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .order('created_at', { ascending: false });
    
    console.log('Alerts result:', { data, error });
    if (error) throw error;
    return (data || []) as DbAlert[];
  },

  async getUnread(): Promise<DbAlert[]> {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .eq('is_read', false)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return (data || []) as DbAlert[];
  },

  async markAsRead(id: string): Promise<void> {
    const { error } = await supabase
      .from('alerts')
      .update({ is_read: true })
      .eq('id', id);
    
    if (error) throw error;
  },

  async markAllAsRead(): Promise<void> {
    const { error } = await supabase
      .from('alerts')
      .update({ is_read: true })
      .eq('is_read', false);
    
    if (error) throw error;
  },

  async create(alert: Omit<DbAlert, 'id' | 'created_at'>): Promise<DbAlert> {
    const { data, error } = await supabase
      .from('alerts')
      .insert([alert])
      .select()
      .single();
    
    if (error) throw error;
    return data as DbAlert;
  }
};
