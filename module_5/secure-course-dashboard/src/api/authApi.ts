import type { User } from '../types';

const users: Array<User & { password: string }> = [
  {
    id: 'u1',
    name: 'Admin Anna',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 'u2',
    name: 'Instructor Ivy',
    username: 'instructor',
    password: 'teach123',
    role: 'instructor',
  },
  {
    id: 'u3',
    name: 'Student Sam',
    username: 'student',
    password: 'learn123',
    role: 'student',
  },
];

const SESSION_KEY = 'module5.demo.userId';
const EXPIRES_KEY = 'module5.demo.expiresAt';
const EXPIRED_FLAG_KEY = 'module5.demo.sessionExpired';
const SESSION_TTL_MS = 30 * 60 * 1000;
const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

function publicUser(user: User & { password: string }): User {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

export async function login(username: string, password: string): Promise<User> {
  await delay();
  const user = users.find(
    (item) => item.username === username && item.password === password,
  );
  if (!user) throw new Error('Invalid username or password.');
  sessionStorage.setItem(SESSION_KEY, user.id);
  sessionStorage.setItem(EXPIRES_KEY, String(Date.now() + SESSION_TTL_MS));
  return publicUser(user);
}

export async function logout() {
  await delay(60);
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(EXPIRES_KEY);
}

export async function getCurrentUser(): Promise<User | null> {
  await delay(60);
  const id = sessionStorage.getItem(SESSION_KEY);
  const expiresAt = Number(sessionStorage.getItem(EXPIRES_KEY) ?? 0);
  if (id && expiresAt <= Date.now()) {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(EXPIRES_KEY);
    sessionStorage.setItem(EXPIRED_FLAG_KEY, 'true');
    return null;
  }
  const user = users.find((item) => item.id === id);
  return user ? publicUser(user) : null;
}

export function consumeSessionExpiredFlag() {
  const expired = sessionStorage.getItem(EXPIRED_FLAG_KEY) === 'true';
  sessionStorage.removeItem(EXPIRED_FLAG_KEY);
  return expired;
}
