// --- FILE START: Frontend/app/layout.tsx ---
import './globals.css';
// Using relative import for local file
import AuthProvider from '../components/AuthProvider'; 

export const metadata = {
  title: 'IoT E-Commerce Platform',
  description: 'Secure platform for IoT device sales.',
};

// We apply Tailwind CSS classes and the custom font globally.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Load Inter font from Google Fonts */}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      {/* Set Inter as the primary font and use antialiased rendering */}
      <body className="bg-gray-50 min-h-screen antialiased font-[Inter]">
        {/* Wrap the entire application in the AuthProvider */}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
// --- FILE END: Frontend/app/layout.tsx ---
