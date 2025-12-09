import { supabase } from './supabase';

export type ActivityAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'APPROVE' | 'REJECT';

interface LogActivityParams {
  action: ActivityAction;
  tableName: string;
  recordId?: string;
  userId?: string;
  userName?: string;
  userRole?: string;
  details?: Record<string, unknown>;
}

export const activityLogger = {
  async log(params: LogActivityParams): Promise<void> {
    try {
      const { error } = await supabase
        .from('activity_logs')
        .insert([{
          action: params.action,
          table_name: params.tableName,
          record_id: params.recordId || null,
          user_id: params.userId || null,
          user_name: params.userName || null,
          user_role: params.userRole || null,
          details: params.details || null,
        }]);
      
      if (error) {
        console.error('Failed to log activity:', error);
      }
    } catch (e) {
      console.error('Activity logging error:', e);
    }
  },

  async logLogin(user: { id: string; name: string; role: string; email: string }): Promise<void> {
    await this.log({
      action: 'LOGIN',
      tableName: 'users',
      recordId: user.id,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      details: { email: user.email, message: 'User logged in successfully' }
    });
  },

  async logLogout(user: { id: string; name: string; role: string }): Promise<void> {
    await this.log({
      action: 'LOGOUT',
      tableName: 'users',
      recordId: user.id,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      details: { message: 'User logged out' }
    });
  },

  async logCreate(tableName: string, recordId: string, user: { id: string; name: string; role: string }, details?: Record<string, unknown>): Promise<void> {
    await this.log({
      action: 'CREATE',
      tableName,
      recordId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      details
    });
  },

  async logUpdate(tableName: string, recordId: string, user: { id: string; name: string; role: string }, details?: Record<string, unknown>): Promise<void> {
    await this.log({
      action: 'UPDATE',
      tableName,
      recordId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      details
    });
  },

  async logDelete(tableName: string, recordId: string, user: { id: string; name: string; role: string }, details?: Record<string, unknown>): Promise<void> {
    await this.log({
      action: 'DELETE',
      tableName,
      recordId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      details
    });
  },

  async logApprove(tableName: string, recordId: string, user: { id: string; name: string; role: string }, details?: Record<string, unknown>): Promise<void> {
    await this.log({
      action: 'APPROVE',
      tableName,
      recordId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      details
    });
  },

  async logReject(tableName: string, recordId: string, user: { id: string; name: string; role: string }, details?: Record<string, unknown>): Promise<void> {
    await this.log({
      action: 'REJECT',
      tableName,
      recordId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      details
    });
  }
};
