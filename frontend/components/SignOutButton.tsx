// --- FILE START: Frontend/components/SignOutButton.tsx ---
"use client";

import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import { useTransition, useState } from 'react';

// This component uses the client-side signOut function from next-auth/react
export default function SignOutButton() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(false);

  const handleSignOut = () => {
    setLoading(true);
    // Use startTransition for potential visual updates while signing out
    startTransition(() => {
      // The callbackUrl ensures Keycloak session is properly terminated before redirecting locally
      signOut({ callbackUrl: '/' });
    });
  };

  return (
    <button
      onClick={handleSignOut}
      disabled={isPending || loading}
      className="flex items-center px-3 py-2 border border-transparent rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 transition disabled:opacity-50"
    >
      {isPending || loading ? (
        <span className="animate-spin mr-2">⚙️</span>
      ) : (
        <LogOut className="h-4 w-4 mr-2" />
      )}
      Sign Out
    </button>
  );
}
// --- FILE END: Frontend/components/SignOutButton.tsx ---
