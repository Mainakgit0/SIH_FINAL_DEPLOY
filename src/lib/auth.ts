// Mock user database
export interface User {
  id: string;
  username: string;
  password: string;
  role: 'field_personnel' | 'supervisor' | 'analyst';
  name: string;
  email: string;
  region?: 'north' | 'south' | 'east' | 'west' | 'central';
}

// Region bounds for India (lat/lng bounds: [[south, west], [north, east]])
export const regionBounds: Record<string, { bounds: [[number, number], [number, number]]; center: [number, number]; zoom: number }> = {
  north: {
    bounds: [[28, 74], [37, 82]],
    center: [32, 77],
    zoom: 6
  },
  south: {
    bounds: [[8, 74], [18, 82]],
    center: [13, 78],
    zoom: 6
  },
  east: {
    bounds: [[20, 82], [28, 97]],
    center: [24, 89],
    zoom: 6
  },
  west: {
    bounds: [[18, 68], [28, 76]],
    center: [23, 72],
    zoom: 6
  },
  central: {
    bounds: [[18, 76], [28, 86]],
    center: [23, 81],
    zoom: 6
  }
};

export const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin@cwc.gov.in',
    password: 'Admin@123',
    role: 'analyst',
    name: 'Admin',
    email: 'admin@cwc.gov.in'
  },
  {
    id: '2',
    username: 'supervisor@cwc.gov.in',
    password: 'Super@123',
    role: 'supervisor',
    name: 'Supervisor',
    email: 'supervisor@cwc.gov.in',
    region: 'east'
  },
  {
    id: '3',
    username: 'analyst@cwc.gov.in',
    password: 'Analyst@123',
    role: 'analyst',
    name: 'Analyst',
    email: 'analyst@cwc.gov.in'
  }
];

export const rolePermissions = {
  field_personnel: {
    canSubmitData: true,
    canViewOwnSubmissions: true,
    canViewDashboard: false,
    canViewReports: false,
    canManageUsers: false,
    canViewAllSubmissions: false,
    canAllocate: false,
    canViewActivityLog: false
  },
  supervisor: {
    canSubmitData: true,
    canViewOwnSubmissions: true,
    canViewDashboard: true,
    canViewReports: true,
    canManageUsers: false,
    canViewAllSubmissions: true,
    canAllocate: true,
    canViewActivityLog: true
  },
  analyst: {
    canSubmitData: true,
    canViewOwnSubmissions: true,
    canViewDashboard: true,
    canViewReports: true,
    canManageUsers: false,
    canViewAllSubmissions: true,
    canAllocate: false,
    canViewActivityLog: false
  }
};

export const authenticateUser = (username: string, password: string): User | null => {
  const user = mockUsers.find(
    u => u.username === username && u.password === password
  );
  return user || null;
};

export const getUserPermissions = (role: User['role'], userId?: string) => {
  // Admin user (id: '1') gets full permissions including user management but no reports
  if (userId === '1') {
    return {
      canSubmitData: true,
      canViewOwnSubmissions: true,
      canViewDashboard: true,
      canViewReports: false,
      canManageUsers: true,
      canViewAllSubmissions: true,
      canAllocate: false,
      canViewActivityLog: true
    };
  }
  
  // Field Personnel analyst (id: '3') - no submissions access
  if (userId === '3') {
    return {
      canSubmitData: false,
      canViewOwnSubmissions: false,
      canViewDashboard: true,
      canViewReports: true,
      canManageUsers: false,
      canViewAllSubmissions: true,
      canAllocate: false,
      canViewActivityLog: false
    };
  }
  
  return rolePermissions[role];
};
