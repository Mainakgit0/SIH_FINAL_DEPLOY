import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, authenticateUser, getUserPermissions } from '@/lib/auth';
import { userService } from '@/lib/database';
import { activityLogger } from '@/lib/activityLogger';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  permissions: ReturnType<typeof getUserPermissions> | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<ReturnType<typeof getUserPermissions> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setPermissions(getUserPermissions(parsedUser.role, parsedUser.id));
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      // Try database authentication first
      const dbUser = await userService.authenticate(username, password);
      
      if (dbUser) {
        // Convert region from "South Zone" format to "south" format for map bounds
        const normalizeRegion = (region?: string): User['region'] | undefined => {
          if (!region) return undefined;
          const regionMap: Record<string, User['region']> = {
            'north zone': 'north',
            'south zone': 'south',
            'east zone': 'east',
            'west zone': 'west',
            'central zone': 'central',
            'north': 'north',
            'south': 'south',
            'east': 'east',
            'west': 'west',
            'central': 'central',
          };
          return regionMap[region.toLowerCase()] || undefined;
        };
        
        const userForContext: User = {
          id: dbUser.id,
          username: dbUser.username,
          password: '', // Don't store password
          role: dbUser.role === 'admin' ? 'analyst' : dbUser.role as User['role'],
          name: dbUser.name,
          email: dbUser.email,
          region: normalizeRegion((dbUser as any).region)
        };
        
        setUser(userForContext);
        // Map admin role to get admin permissions
        const permissionUserId = dbUser.role === 'admin' ? '1' : dbUser.id;
        setPermissions(getUserPermissions(userForContext.role, permissionUserId));
        localStorage.setItem('user', JSON.stringify(userForContext));
        
        // Log login activity
        await activityLogger.logLogin({
          id: dbUser.id,
          name: dbUser.name,
          role: dbUser.role,
          email: dbUser.email
        });
        
        setIsLoading(false);
        return true;
      }
    } catch (error) {
      console.log('Database auth failed, falling back to local auth:', error);
    }
    
    // Fallback to local authentication
    const authenticatedUser = authenticateUser(username, password);
    
    if (authenticatedUser) {
      const { password: _, ...userWithoutPassword } = authenticatedUser;
      setUser(userWithoutPassword as User);
      setPermissions(getUserPermissions(authenticatedUser.role, authenticatedUser.id));
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      
      // Log login activity
      await activityLogger.logLogin({
        id: authenticatedUser.id,
        name: authenticatedUser.name,
        role: authenticatedUser.role,
        email: authenticatedUser.email
      });
      
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const logout = async () => {
    if (user) {
      // Log logout activity
      await activityLogger.logLogout({
        id: user.id,
        name: user.name,
        role: user.role
      });
    }
    setUser(null);
    setPermissions(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        permissions,
        isLoading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
