import { User, LoginCredentials, RegisterData, Permission } from '../types/auth';

// Mock data - In production, this would be replaced with actual API calls
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
    permissions: [],
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    isActive: true,
  },
  {
    id: '2',
    email: 'user@example.com',
    name: 'Regular User',
    role: 'user',
    permissions: [
      {
        id: 'perf-view',
        name: 'View Performance Dashboard',
        description: 'Can view performance metrics and charts',
        module: 'performance',
      },
    ],
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    isActive: true,
  },
];

const mockPermissions: Permission[] = [
  {
    id: 'perf-view',
    name: 'View Performance Dashboard',
    description: 'Can view performance metrics and charts',
    module: 'performance',
  },
  {
    id: 'perf-manage',
    name: 'Manage Performance Tests',
    description: 'Can upload and manage performance test files',
    module: 'performance',
  },
  {
    id: 'log-view',
    name: 'View Log Analysis',
    description: 'Can view log analysis and insights',
    module: 'logs',
  },
  {
    id: 'log-manage',
    name: 'Manage Log Files',
    description: 'Can upload and manage log files',
    module: 'logs',
  },
  {
    id: 'user-manage',
    name: 'Manage Users',
    description: 'Can create, edit, and delete users',
    module: 'users',
  },
  {
    id: 'admin-panel',
    name: 'Access Admin Panel',
    description: 'Can access administrative functions',
    module: 'admin',
  },
];

// Simulate JWT token generation
const generateToken = (user: User): string => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    iat: Date.now(),
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  };
  return btoa(JSON.stringify(payload));
};

// Simulate token validation
const validateToken = (token: string): User | null => {
  try {
    const payload = JSON.parse(atob(token));
    if (payload.exp < Date.now()) {
      return null; // Token expired
    }
    const user = mockUsers.find(u => u.id === payload.id);
    return user || null;
  } catch {
    return null;
  }
};

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const user = mockUsers.find(u => u.email === credentials.email);
    
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.isActive) {
      throw new Error('Account is deactivated');
    }

    // In production, you would verify the password hash
    if (credentials.password !== 'password123') {
      throw new Error('Invalid password');
    }

    // Update last login
    user.lastLogin = new Date().toISOString();

    const token = generateToken(user);
    return { user, token };
  },

  async register(data: RegisterData): Promise<{ user: User; token: string }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (data.password !== data.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    if (mockUsers.find(u => u.email === data.email)) {
      throw new Error('Email already exists');
    }

    const newUser: User = {
      id: (mockUsers.length + 1).toString(),
      email: data.email,
      name: data.name,
      role: 'user',
      permissions: [
        {
          id: 'perf-view',
          name: 'View Performance Dashboard',
          description: 'Can view performance metrics and charts',
          module: 'performance',
        },
      ],
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    mockUsers.push(newUser);
    const token = generateToken(newUser);
    return { user: newUser, token };
  },

  async validateToken(token: string): Promise<User | null> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return validateToken(token);
  },

  async getAllUsers(): Promise<User[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockUsers;
  },

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...updates };
    return mockUsers[userIndex];
  },

  async deleteUser(userId: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    mockUsers.splice(userIndex, 1);
  },

  async getAllPermissions(): Promise<Permission[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockPermissions;
  },

  async updateUserPermissions(userId: string, permissions: Permission[]): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    mockUsers[userIndex].permissions = permissions;
    return mockUsers[userIndex];
  },
};