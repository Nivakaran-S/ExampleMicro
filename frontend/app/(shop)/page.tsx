// --- FILE START: Frontend/app/(shop)/page.tsx ---
"use client";

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2, Zap, Wifi, HeartPulse, Shield, XCircle } from 'lucide-react';
import SignOutButton from '@/components/SignOutButton';

const mockProducts = [
  { id: 1, name: "Smart ECG Monitor", description: "Real-time cardiac rhythm tracking for patients.", icon: <HeartPulse className="h-6 w-6 text-red-500" />, price: 45000 },
  { id: 2, name: "Remote Patient Gateway", description: "Securely transfers health data to hospital systems.", icon: <Wifi className="h-6 w-6 text-blue-500" />, price: 89000 },
  { id: 3, name: "Admin Asset Tracker", description: "Monitors the location and status of hospital equipment.", icon: <Shield className="h-6 w-6 text-green-500" />, price: 22000 },
];

export default function ShopPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect Logic
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <Loader2 className="mr-2 h-6 w-6 animate-spin text-indigo-600" />
        <span className="text-gray-600">Loading shop session...</span>
      </div>
    );
  }

  if (status === "unauthenticated") {
    // Redirect to login page if not authenticated
    router.push('/login?callbackUrl=/shop');
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <XCircle className="mr-2 h-6 w-6 text-red-600" />
        <span className="text-red-600">Access Denied. Redirecting to login...</span>
      </div>
    );
  }

  // --- Authenticated View ---
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="w-full bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Zap className="h-6 w-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-gray-900">IoT Device Catalog</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              Welcome, <strong className="text-indigo-600">{(session as any)?.user?.name || (session as any)?.user?.email}</strong>
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-6">Available Devices</h2>
        
        {/* Token Information Card */}
        <div className="mb-8 p-4 bg-indigo-50 border border-indigo-200 rounded-xl shadow-inner text-sm overflow-x-auto">
          <h3 className="font-semibold text-indigo-700 mb-1">Authenticated Token Details:</h3>
          <p className="text-indigo-600">
            **Access Token**: {(session as any)?.accessToken ? (session as any).accessToken.substring(0, 30) + "..." : "N/A"}
          </p>
          <p className="text-indigo-600">
            **Roles**: {((session as any)?.roles || []).join(', ') || "No roles found"}
          </p>
          <p className="mt-2 text-xs text-indigo-500">
            This token is automatically sent to the API Gateway for accessing backend services.
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {mockProducts.map((product) => (
            <div key={product.id} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300 border border-gray-200 flex flex-col">
              <div className="flex items-center space-x-4 mb-4">
                <div className="p-3 bg-gray-100 rounded-full">{product.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900">{product.name}</h3>
              </div>
              <p className="text-gray-600 flex-grow mb-4">{product.description}</p>
              <div className="mt-auto flex justify-between items-center">
                <span className="text-2xl font-bold text-green-700">LKR {product.price.toLocaleString()}</span>
                <button
                  className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg shadow-md hover:bg-indigo-700 transition"
                  onClick={() => console.log(`Adding ${product.name} to cart!`)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
// --- FILE END: Frontend/app/(shop)/page.tsx ---