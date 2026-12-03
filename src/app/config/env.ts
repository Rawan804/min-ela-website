export const env = {
  apiUrl: import.meta.env.VITE_API_URL as string | undefined,
  auth0Domain: import.meta.env.VITE_AUTH0_DOMAIN as string | undefined,
  auth0ClientId: import.meta.env.VITE_AUTH0_CLIENT_ID as string | undefined,
  auth0Audience: import.meta.env.VITE_AUTH0_AUDIENCE as string | undefined,
  auth0DatabaseConnection: import.meta.env.VITE_AUTH0_DATABASE_CONNECTION as string | undefined,
}
