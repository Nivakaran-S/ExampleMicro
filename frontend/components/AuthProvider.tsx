// --- FILE START: Frontend/components/AuthProvider.tsx ---
"use client";

import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";

// Wrapper component to provide session context to the entire application.
// Must be a client component for useSession() to work.
interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  return (
    <SessionProvider>
      {children}
    </SessionProvider>
  );
}
// --- FILE END: Frontend/components/AuthProvider.tsx ---
