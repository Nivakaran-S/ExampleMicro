// --- FILE START: Frontend/lib/auth.ts ---
import { NextAuthOptions } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";

// Keycloak setup variables, pulled from .env.local
const KEYCLOAK_URL = process.env.KEYCLOAK_URL;
const KEYCLOAK_REALM = process.env.KEYCLOAK_REALM;
const KEYCLOAK_CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID;
const KEYCLOAK_CLIENT_SECRET = process.env.KEYCLOAK_CLIENT_SECRET;

// Ensure configuration is present
if (!KEYCLOAK_URL || !KEYCLOAK_REALM || !KEYCLOAK_CLIENT_ID || !KEYCLOAK_CLIENT_SECRET) {
  throw new Error("Missing Keycloak environment variables for authentication setup.");
}

// The core configuration object for NextAuth
export const authOptions: NextAuthOptions = {
    providers: [
        KeycloakProvider({
            clientId: KEYCLOAK_CLIENT_ID,
            clientSecret: KEYCLOAK_CLIENT_SECRET,
            issuer: `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}`,
            // Standard scope for OIDC, includes roles
            authorization: { params: { scope: "openid profile email" } },
        }),
    ],
    secret: process.env.NEXTAUTH_SECRET,
    session: {
        strategy: "jwt",
    },
    callbacks: {
        // This JWT callback handles token persistence and refresh
        async jwt({ token, account, profile }) {
            // Persist the OAuth access_token and roles to the token right after signin
            if (account) {
                token.accessToken = account.access_token;
                token.idToken = account.id_token;
                // Keycloak roles are often in realm_access.roles or resource_access.[client].roles
                token.roles = (profile as any)?.realm_access?.roles || []; 
            }
            return token;
        },
        // Session callback exposes the token data to the client-side session hook (useSession)
        async session({ session, token }) {
            // Extend the session object with the custom properties from the JWT
            (session as any).accessToken = token.accessToken; 
            (session as any).roles = token.roles; 
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
};
// --- FILE END: Frontend/lib/auth.ts ---
