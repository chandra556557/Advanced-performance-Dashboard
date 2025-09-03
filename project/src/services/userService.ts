import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb';
import { getCollection } from '../config/database';
import { UserDocument } from '../models/TestResult';

interface CreateUserData {
  username: string;
  email: string;
  password: string;
  role?: 'admin' | 'user';
  profile?: Partial<UserDocument['profile']>;
}

interface UpdateUserData {
  username?: string;
  email?: string;
  profile?: Partial<UserDocument['profile']>;
  preferences?: Partial<UserDocument['preferences']>;
  isActive?: boolean;
}

class UserService {
  private getCollection() {
    return getCollection<UserDocument>('users');
  }

  /**
   * Create a new user
   */
  async createUser(userData: CreateUserData): Promise<string> {
    try {
      const collection = this.getCollection();
      
      // Check if user already exists
      const existingUser = await collection.findOne({
        $or: [
          { email: userData.email },
          { username: userData.username }
        ]
      });

      if (existingUser) {
        throw new Error('User with this email or username already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      const user: UserDocument = {
        id: this.generateId(),
        username: userData.username,
        email: userData.email,
        password: hashedPassword,
        role: userData.role || 'user',
        permissions: this.getDefaultPermissions(userData.role || 'user'),
        profile: {
          firstName: '',
          lastName: '',
          avatar: '',
          company: '',
          department: '',
          ...userData.profile
        },
        preferences: {
          theme: 'light',
          notifications: true,
          defaultTestEnvironment: 'development'
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = await collection.insertOne(user);
      console.log(`User created: ${user.id}`);
      return user.id;
    } catch (error) {
      console.error('Failed to create user:', error);
      throw new Error(`Failed to create user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Authenticate user
   */
  async authenticateUser(email: string, password: string): Promise<UserDocument | null> {
    try {
      const collection = this.getCollection();
      
      const user = await collection.findOne({ 
        email: email.toLowerCase(),
        isActive: true 
      });

      if (!user) {
        return null;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return null;
      }

      // Update last login
      await collection.updateOne(
        { _id: user._id },
        { 
          $set: { 
            lastLogin: new Date(),
            updatedAt: new Date()
          } 
        }
      );

      return user;
    } catch (error) {
      console.error('Failed to authenticate user:', error);
      return null;
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<UserDocument | null> {
    try {
      const collection = this.getCollection();
      return await collection.findOne({ id, isActive: true });
    } catch (error) {
      console.error('Failed to get user:', error);
      return null;
    }
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<UserDocument | null> {
    try {
      const collection = this.getCollection();
      return await collection.findOne({ 
        email: email.toLowerCase(), 
        isActive: true 
      });
    } catch (error) {
      console.error('Failed to get user by email:', error);
      return null;
    }
  }

  /**
   * Update user
   */
  async updateUser(id: string, updates: UpdateUserData): Promise<boolean> {
    try {
      const collection = this.getCollection();
      
      // If email is being updated, check for duplicates
      if (updates.email) {
        const existingUser = await collection.findOne({
          email: updates.email.toLowerCase(),
          id: { $ne: id }
        });

        if (existingUser) {
          throw new Error('Email already in use by another user');
        }
      }

      // If username is being updated, check for duplicates
      if (updates.username) {
        const existingUser = await collection.findOne({
          username: updates.username,
          id: { $ne: id }
        });

        if (existingUser) {
          throw new Error('Username already in use by another user');
        }
      }

      const result = await collection.updateOne(
        { id },
        { 
          $set: { 
            ...updates,
            updatedAt: new Date()
          } 
        }
      );

      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Failed to update user:', error);
      throw new Error(`Failed to update user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Change user password
   */
  async changePassword(id: string, oldPassword: string, newPassword: string): Promise<boolean> {
    try {
      const collection = this.getCollection();
      
      const user = await collection.findOne({ id, isActive: true });
      if (!user) {
        throw new Error('User not found');
      }

      // Verify old password
      const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
      if (!isOldPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 12);

      const result = await collection.updateOne(
        { id },
        { 
          $set: { 
            password: hashedNewPassword,
            updatedAt: new Date()
          } 
        }
      );

      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Failed to change password:', error);
      throw new Error(`Failed to change password: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get all users (admin only)
   */
  async getAllUsers(includeInactive: boolean = false): Promise<UserDocument[]> {
    try {
      const collection = this.getCollection();
      
      const query = includeInactive ? {} : { isActive: true };
      
      return await collection
        .find(query)
        .sort({ createdAt: -1 })
        .toArray();
    } catch (error) {
      console.error('Failed to get all users:', error);
      throw new Error(`Failed to get all users: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Deactivate user (soft delete)
   */
  async deactivateUser(id: string): Promise<boolean> {
    try {
      const collection = this.getCollection();
      
      const result = await collection.updateOne(
        { id },
        { 
          $set: { 
            isActive: false,
            updatedAt: new Date()
          } 
        }
      );

      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Failed to deactivate user:', error);
      throw new Error(`Failed to deactivate user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update user permissions
   */
  async updateUserPermissions(id: string, permissions: string[]): Promise<boolean> {
    try {
      const collection = this.getCollection();
      
      const result = await collection.updateOne(
        { id },
        { 
          $set: { 
            permissions,
            updatedAt: new Date()
          } 
        }
      );

      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Failed to update user permissions:', error);
      throw new Error(`Failed to update user permissions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats() {
    try {
      const collection = this.getCollection();
      
      const pipeline = [
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            activeUsers: { 
              $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] } 
            },
            adminUsers: { 
              $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } 
            },
            recentLogins: {
              $sum: {
                $cond: [
                  { 
                    $gte: [
                      '$lastLogin', 
                      { $dateSubtract: { startDate: new Date(), unit: 'day', amount: 7 } }
                    ] 
                  },
                  1,
                  0
                ]
              }
            }
          }
        }
      ];

      const [stats] = await collection.aggregate(pipeline).toArray();
      
      return stats || {
        totalUsers: 0,
        activeUsers: 0,
        adminUsers: 0,
        recentLogins: 0
      };
    } catch (error) {
      console.error('Failed to get user stats:', error);
      return {
        totalUsers: 0,
        activeUsers: 0,
        adminUsers: 0,
        recentLogins: 0
      };
    }
  }

  private getDefaultPermissions(role: 'admin' | 'user'): string[] {
    if (role === 'admin') {
      return [
        'perf-view',
        'perf-create',
        'perf-edit',
        'perf-delete',
        'users-view',
        'users-create',
        'users-edit',
        'users-delete',
        'admin-panel'
      ];
    } else {
      return [
        'perf-view',
        'perf-create',
        'perf-edit'
      ];
    }
  }

  private generateId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const userService = new UserService();

// Helper functions for easy access
export const createUser = (userData: CreateUserData) => 
  userService.createUser(userData);

export const authenticateUser = (email: string, password: string) => 
  userService.authenticateUser(email, password);

export const getUserById = (id: string) => 
  userService.getUserById(id);

export const getUserByEmail = (email: string) => 
  userService.getUserByEmail(email);

export const updateUser = (id: string, updates: UpdateUserData) => 
  userService.updateUser(id, updates);

export const changePassword = (id: string, oldPassword: string, newPassword: string) => 
  userService.changePassword(id, oldPassword, newPassword);

export { UserService };
export type { CreateUserData, UpdateUserData };