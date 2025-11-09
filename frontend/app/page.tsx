// --- FILE START: Frontend/app/page.tsx ---
import Link from 'next/link';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Zap, LogIn, ShoppingCart } from 'lucide-react';
import SignOutButton from '@/components/SignOutButton';

// Utility component to abstract the sign-out functionality
function SignOut() {
  return (
    <SignOutButton />
  );
}

export default async function HomePage() {
  // Check if user is logged in on the server
  const session = await getServerSession(authOptions);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header/Navigation */}
      <header className="w-full bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Zap className="h-6 w-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-gray-900">IoT E-Commerce LK</h1>
          </div>
          <nav className="flex items-center space-x-4">
            {session ? (
              <>
                <Link href="/shop" className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition">
                  <ShoppingCart className="h-5 w-5 inline mr-1" />
                  Go to Shop
                </Link>
                <SignOut />
              </>
            ) : (
              <Link href="/login" className="flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition">
                <LogIn className="h-4 w-4 mr-2" />
                Login / Register
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex items-center justify-center p-4">
        <div className="text-center max-w-3xl">
          <h2 className="text-5xl font-extrabold text-gray-900 leading-tight mb-4">
            Empower Sri Lankan Health <span className="text-indigo-600">with Smart IoT Devices</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            The professional platform for Doctors, Patients, and Administration to manage and purchase certified medical IoT devices.
          </p>
          <div className="flex justify-center space-x-4">
            {session ? (
                <Link
                  href="/shop"
                  className="px-8 py-3 text-lg font-semibold text-white bg-green-500 rounded-lg shadow-lg hover:bg-green-600 transition duration-300"
                >
                  View Catalog
                </Link>
            ) : (
              <Link
                href="/login"
                className="px-8 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 transition duration-300"
              >
                Get Started
              </Link>
            )}
          </div>
          
          {session && (
            <div className="mt-8 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                <p className="text-sm text-indigo-800">
                    Welcome back, **{session.user?.name || session.user?.email}**! 
                    Your access token is ready for API calls.
                </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer (Optional) */}
      <footer className="p-4 text-center text-gray-500 text-sm border-t">
        &copy; {new Date().getFullYear()} IoT E-Commerce Platform. Production Ready Architecture.
      </footer>
    </div>
  );
}
// --- FILE END: Frontend/app/page.tsx ---
