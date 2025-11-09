// --- FILE START: Frontend/app/api/auth/[...nextauth]/route.ts ---
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth"; 

// Auth.js handlers use the imported authOptions
const handler = NextAuth(authOptions);

// Export handlers for GET and POST requests
export { handler as GET, handler as POST };
// --- FILE END: Frontend/app/api/auth/[...nextauth]/route.ts ---
