import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

const AuthContext = createContext(undefined);
const SESSION_KEY = 'app_session';

const normalizeUser = (user) => ({
  ...user,
  full_name: user?.fullName || user?.full_name || user?.name || '',
  register_number: user?.registerNumber || user?.register_number || null,
  employee_number: user?.employeeNumber || user?.employee_number || null,
  subjectIds: user?.subjectIds || user?.subject_ids || [],
});

const readResponse = async (response) => {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
};

const responseError = (data, fallback) =>
  data?.error || data?.message || data?.detail || fallback;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const session = JSON.parse(raw);
        setUser(session.user || null);
        setProfile(session.profile || null);
        setUserRole(session.role || null);
      }
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const persistSession = (sessionUser) => {
    const mappedUser = normalizeUser(sessionUser);
    setUser(mappedUser);
    setProfile(mappedUser);
    setUserRole(mappedUser.role || null);
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ user: mappedUser, profile: mappedUser, role: mappedUser.role || null })
    );
  };

  // Registration creates the account only. The user signs in separately afterwards.
  const signUp = async (email, password, fullName, role = 'student') => {
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          fullName: fullName.trim(),
          role,
        }),
      });
      const data = await readResponse(response);
      if (!response.ok) throw new Error(responseError(data, `Signup failed (${response.status})`));
      if (!data.user) throw new Error('The server did not return the created user.');
      return { error: null, user: normalizeUser(data.user) };
    } catch (error) {
      return { error };
    }
  };

  const signIn = async (identifier, password) => {
    try {
      const value = identifier.trim();
      const normalizedIdentifier = value.includes('@') ? value.toLowerCase() : value;
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: normalizedIdentifier, password }),
      });
      const data = await readResponse(response);
      if (!response.ok) throw new Error(responseError(data, `Login failed (${response.status})`));
      if (!data.user) throw new Error('Login response did not include a user.');
      if (data.token) sessionStorage.setItem('app_token', data.token);
      persistSession(data.user);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const signOut = async () => {
    setUser(null);
    setProfile(null);
    setUserRole(null);
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem('app_token');
  };

  const adminCreateStudent = async ({ fullName, email, password, registerNumber, username }) => {
    try {
      const response = await apiFetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, registerNumber, username, role: 'student' }),
      });
      const data = await readResponse(response);
      if (!response.ok) throw new Error(responseError(data, 'Failed to create student'));
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const adminCreateFaculty = async ({ fullName, email, password, employeeNumber, section, subjectIds, username }) => {
    try {
      const response = await apiFetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, employeeNumber, section, subjectIds, username, role: 'teacher' }),
      });
      const data = await readResponse(response);
      if (!response.ok) throw new Error(responseError(data, 'Failed to create faculty'));
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const getAllUsers = async () => {
    try {
      const response = await apiFetch('/api/auth/users');
      if (!response.ok) return [];
      return await response.json();
    } catch {
      return [];
    }
  };

  const resetPassword = async () => ({ error: new Error('Password reset is not configured on the backend yet.') });

  return (
    <AuthContext.Provider value={{
      user, session: null, profile, userRole, loading,
      signUp, signIn, signOut, resetPassword, getAllUsers,
      adminCreateStudent, adminCreateFaculty,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
