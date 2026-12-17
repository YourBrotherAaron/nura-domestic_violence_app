import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';

import * as session from './session';

type AuthValue = {
  status: session.AuthStatus;
  signIn: typeof session.signIn;
  register: typeof session.register;
  signOut: typeof session.signOut;
};

const AuthContext = createContext<AuthValue | null>(null);

/** Makes the sign-in state (nura/auth/session.ts) available to every Nura screen through useAuth(). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const status = useSyncExternalStore(session.subscribe, session.getStatus, session.getStatus);

  useEffect(() => {
    session.restore();
  }, []);

  return (
    <AuthContext.Provider value={{ status, signIn: session.signIn, register: session.register, signOut: session.signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
