// --- FILE START: Frontend/app/(auth)/login/page.tsx ---
"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Zap } from 'lucide-react';

export default function LoginPage() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect authenticated users
  useEffect(() => {
    if (status === "authenticated") {
      router.push(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Trigger Keycloak login flow using NextAuth
    try {
      await signIn("keycloak", { 
        callbackUrl: callbackUrl, 
        // Force redirect immediately to Keycloak login page
        redirect: true 
      });
    } catch (err) {
      console.error("Sign-in error:", err);
      setError("Failed to connect to authentication server.");
      setLoading(false);
    }
  };

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <Loader2 className="mr-2 h-6 w-6 animate-spin text-indigo-600" />
        <span className="text-gray-600">Loading Session...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl border border-indigo-100">
        <div className="flex flex-col items-center mb-6">
          <Zap className="h-10 w-10 text-indigo-600 mb-2" />
          <h1 className="text-3xl font-bold text-gray-900">IoT E-Commerce Login</h1>
          <p className="text-sm text-gray-500 mt-1">Secured by Keycloak</p>
        </div>

        <form onSubmit={handleSignIn} className="space-y-6">
          <div className="text-center bg-indigo-50 border border-indigo-200 p-4 rounded-lg">
            <p className="text-indigo-700 text-sm">
              This platform uses an external Identity Provider for authentication.
              Click the button below to be securely redirected to the Login/Registration portal.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out disabled:bg-indigo-400"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Connecting...
              </>
            ) : (
              "Continue to Keycloak Sign In / Register"
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
            Error: {error}
          </div>
        )}
      </div>
    </div>
  );
}
// --- FILE END: Frontend/app/(auth)/login/page.tsx ---
