import { UserProfile, ProgressMap, UnitProgress } from '../types';
import {
  saveUserToFirestore,
  saveProgressToFirestore,
  loadProgressFromFirestore,
  saveUserLastStateToFirestore,
  loadUserDataFromFirestore,
} from './firebase';

const AUTH_USER_KEY = 'lang_player_current_user';
const AUTH_USERS_DB_KEY = 'lang_player_registered_users';
const DEFAULT_COURSE_ID = 'en_ko_300';

// Default guest user
export const GUEST_USER: UserProfile = {
  id: 'guest',
  name: '게스트 학습자',
  email: 'guest@learning.local',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  createdAt: new Date().toISOString(),
  lastLoginAt: new Date().toISOString(),
  provider: 'guest',
};

// Retrieve current logged in user from localStorage
export function getCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to get current user:', e);
  }
  return null;
}

// Retrieve registered users DB from localStorage
export function getRegisteredUsers(): Record<string, { profile: UserProfile; passwordHash: string }> {
  try {
    const raw = localStorage.getItem(AUTH_USERS_DB_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to get registered users:', e);
  }
  return {};
}

// Save user DB
function saveRegisteredUsers(users: Record<string, { profile: UserProfile; passwordHash: string }>) {
  try {
    localStorage.setItem(AUTH_USERS_DB_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save registered users:', e);
  }
}

// Set current active session
export function setCurrentUser(user: UserProfile | null) {
  try {
    if (user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      saveUserToFirestore(user);
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  } catch (e) {
    console.error('Failed to set current user:', e);
  }
}

// Login with email and password
export function loginWithEmail(email: string, pass: string): { success: boolean; message: string; user?: UserProfile } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !pass) {
    return { success: false, message: '이메일과 비밀번호를 모두 입력해주세요.' };
  }

  const users = getRegisteredUsers();
  const found = Object.values(users).find((u) => u.profile.email.toLowerCase() === cleanEmail);

  if (!found) {
    return { success: false, message: '등록되지 않은 이메일 계정입니다. 회원가입을 먼저 진행해주세요.' };
  }

  if (found.passwordHash !== pass) {
    return { success: false, message: '비밀번호가 일치하지 않습니다. 다시 확인해주세요.' };
  }

  const updatedProfile: UserProfile = {
    ...found.profile,
    lastLoginAt: new Date().toISOString(),
  };

  users[found.profile.id] = {
    ...found,
    profile: updatedProfile,
  };
  saveRegisteredUsers(users);
  setCurrentUser(updatedProfile);

  return { success: true, message: '성공적으로 로그인되었습니다.', user: updatedProfile };
}

// Register new user
export function registerWithEmail(name: string, email: string, pass: string): { success: boolean; message: string; user?: UserProfile } {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName || !cleanEmail || !pass) {
    return { success: false, message: '모든 필수 항목을 입력해주세요.' };
  }

  if (pass.length < 4) {
    return { success: false, message: '비밀번호는 최소 4자 이상이어야 합니다.' };
  }

  const users = getRegisteredUsers();
  const existing = Object.values(users).find((u) => u.profile.email.toLowerCase() === cleanEmail);

  if (existing) {
    return { success: false, message: '이미 가입된 이메일 주소입니다.' };
  }

  const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const avatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
  ];
  const avatar = avatars[Math.floor(Math.random() * avatars.length)];

  const newProfile: UserProfile = {
    id: userId,
    name: cleanName,
    email: cleanEmail,
    avatar,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
    provider: 'email',
  };

  users[userId] = {
    profile: newProfile,
    passwordHash: pass,
  };

  saveRegisteredUsers(users);
  setCurrentUser(newProfile);

  return { success: true, message: '회원가입이 완료되어 자동 로그인되었습니다.', user: newProfile };
}

// Quick social or guest login
export function quickSocialLogin(provider: 'google' | 'kakao' | 'guest', customName?: string): UserProfile {
  let user: UserProfile;

  if (provider === 'guest') {
    user = {
      ...GUEST_USER,
      lastLoginAt: new Date().toISOString(),
    };
  } else {
    const providerName = provider === 'google' ? 'Google' : '카카오';
    const userId = `${provider}_` + Date.now();
    user = {
      id: userId,
      name: customName || `${providerName} 사용자`,
      email: `${userId}@${provider}.social`,
      avatar: provider === 'google'
        ? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
        : 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      provider,
    };
  }

  setCurrentUser(user);
  return user;
}

// Logout
export function logoutUser() {
  setCurrentUser(null);
}

// User progress storage key generator
export function getUserProgressKey(userId: string | undefined, courseId: string): string {
  const effectiveUserId = userId || 'guest';
  return `user_progress_${effectiveUserId}_${courseId}`;
}

// Load progress for specific user
export function loadUserProgress(userId: string | undefined, courseId: string): ProgressMap {
  try {
    const key = getUserProgressKey(userId, courseId);
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }

    // Fallback: Check standard course progress if guest/first time
    const legacyKey = `lang_progress_${courseId}`;
    const legacyRaw = localStorage.getItem(legacyKey);
    if (legacyRaw) {
      return JSON.parse(legacyRaw);
    }
  } catch (e) {
    console.error('Failed to load user progress:', e);
  }
  return {};
}

// Save progress for specific user
export function saveUserProgress(userId: string | undefined, courseId: string, progress: ProgressMap) {
  try {
    const key = getUserProgressKey(userId, courseId);
    localStorage.setItem(key, JSON.stringify(progress));

    // Sync with Firestore Cloud DB
    const effectiveUserId = userId || 'guest';
    saveProgressToFirestore(effectiveUserId, courseId, progress);

    // Also update general key for backward compatibility
    localStorage.setItem(`lang_progress_${courseId}`, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save user progress:', e);
  }
}

// Get the last studied course ID
export function getLastStudiedCourse(userId: string | undefined): string {
  try {
    const eff = userId || 'guest';
    const userSpecific = localStorage.getItem(`lang_last_course_${eff}`);
    if (userSpecific) return userSpecific;

    const globalCourse = localStorage.getItem('lang_last_course');
    if (globalCourse) return globalCourse;
  } catch (e) {
    console.warn('Failed to get last studied course:', e);
  }
  return DEFAULT_COURSE_ID;
}

// Get the last studied unit index for a course
export function getLastStudiedUnitIndex(userId: string | undefined, courseId: string): number {
  try {
    const eff = userId || 'guest';
    const rawUserUnit = localStorage.getItem(`lang_last_unit_${eff}_${courseId}`);
    if (rawUserUnit !== null) {
      const parsed = parseInt(rawUserUnit, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }

    const rawGlobalUnit = localStorage.getItem(`lang_last_unit_${courseId}`);
    if (rawGlobalUnit !== null) {
      const parsed = parseInt(rawGlobalUnit, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch (e) {
    console.warn('Failed to get last studied unit:', e);
  }
  return 0;
}

// Save the last studied course and unit index
export function saveLastStudiedState(userId: string | undefined, courseId: string, unitIndex: number) {
  try {
    const eff = userId || 'guest';
    localStorage.setItem(`lang_last_course_${eff}`, courseId);
    localStorage.setItem('lang_last_course', courseId);
    localStorage.setItem(`lang_last_unit_${eff}_${courseId}`, String(unitIndex));
    localStorage.setItem(`lang_last_unit_${courseId}`, String(unitIndex));

    if (userId && userId !== 'guest') {
      saveUserLastStateToFirestore(userId, courseId, unitIndex);
    }
  } catch (e) {
    console.warn('Failed to save last studied state:', e);
  }
}

// Sync latest user learning state from Firestore Cloud
export async function syncUserFromCloud(
  userId: string,
  onSynced?: (data: { lastCourseId?: string; lastUnitIndex?: number; progressMap?: ProgressMap }) => void
) {
  if (!userId || userId === 'guest') return;

  try {
    const userData = await loadUserDataFromFirestore(userId);
    if (!userData) return;

    const lastCourseId = userData.lastCourseId;
    let lastUnitIndex: number | undefined;

    if (lastCourseId && userData.lastUnitIndexMap && typeof userData.lastUnitIndexMap[lastCourseId] === 'number') {
      lastUnitIndex = userData.lastUnitIndexMap[lastCourseId];
    }

    // Save cloud values to localStorage for future instant boots
    if (lastCourseId) {
      localStorage.setItem(`lang_last_course_${userId}`, lastCourseId);
      localStorage.setItem('lang_last_course', lastCourseId);
      if (lastUnitIndex !== undefined) {
        localStorage.setItem(`lang_last_unit_${userId}_${lastCourseId}`, String(lastUnitIndex));
        localStorage.setItem(`lang_last_unit_${lastCourseId}`, String(lastUnitIndex));
      }
    }

    // Load progress of this course from Firestore
    let progressMap: ProgressMap | undefined;
    const targetCourse = lastCourseId || DEFAULT_COURSE_ID;
    const cloudProgress = await loadProgressFromFirestore(userId, targetCourse);
    if (cloudProgress) {
      progressMap = cloudProgress as ProgressMap;
      const key = getUserProgressKey(userId, targetCourse);
      localStorage.setItem(key, JSON.stringify(progressMap));
    }

    if (onSynced) {
      onSynced({
        lastCourseId,
        lastUnitIndex,
        progressMap,
      });
    }
  } catch (err) {
    console.warn('Sync from cloud failed, continuing with local data:', err);
  }
}
