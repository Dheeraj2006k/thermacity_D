
import { UserProfile, UserRole } from '../types';

/**
 * AUTHENTICATION & IDENTITY SERVICE
 * Production simulation using localStorage for persistence
 */

const AUTH_KEY = 'thermacity_users';
const SESSION_KEY = 'thermacity_session';

// Mock hashing (in production, use bcrypt/Argon2 on server)
const simpleHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
};

export const AuthService = {
  // Fixed typo: changed password type from 'b' to 'string'
  signUp: (username: string, password: string, role: UserRole): { success: boolean; message: string } => {
    const users = JSON.parse(localStorage.getItem(AUTH_KEY) || '{}');
    if (users[username]) return { success: false, message: 'Username already exists' };

    users[username] = {
      username,
      role,
      password: simpleHash(password),
      activity: [],
      stats: { areasAnalyzed: 0, simulationsCompleted: 0, reportsGenerated: 0 }
    };

    localStorage.setItem(AUTH_KEY, JSON.stringify(users));
    return { success: true, message: 'Account created' };
  },

  // Fixed typo: changed password type from 'b' to 'string'
  login: (username: string, password: string, role: UserRole): { success: boolean; user?: UserProfile; message: string } => {
    const users = JSON.parse(localStorage.getItem(AUTH_KEY) || '{}');
    const user = users[username];

    if (!user) return { success: false, message: 'Invalid credentials' };
    if (user.role !== role) return { success: false, message: 'Role mismatch' };
    if (user.password !== simpleHash(password)) return { success: false, message: 'Invalid credentials' };

    const profile: UserProfile = {
      username: user.username,
      role: user.role,
      activity: user.activity,
      stats: user.stats
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
    return { success: true, user: profile, message: 'Login successful' };
  },

  getSession: (): UserProfile | null => {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  updateProgress: (activity: any) => {
    const session = AuthService.getSession();
    if (!session) return;

    // Add to activity (last 10)
    session.activity = [activity, ...session.activity.filter(a => a.areaId !== activity.areaId)].slice(0, 10);
    
    if (activity.actionType === 'VIEW') session.stats.areasAnalyzed++;
    if (activity.actionType === 'SIMULATION') session.stats.simulationsCompleted++;
    if (activity.actionType === 'REPORT') session.stats.reportsGenerated++;

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    // Update permanent store
    const users = JSON.parse(localStorage.getItem(AUTH_KEY) || '{}');
    if (users[session.username]) {
      users[session.username].activity = session.activity;
      users[session.username].stats = session.stats;
      localStorage.setItem(AUTH_KEY, JSON.stringify(users));
    }
  }
};
