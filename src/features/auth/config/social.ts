export type SocialProvider = 'google' | 'apple'

/**
 * Connections use Auth0 Universal Login; availability depends on the tenant configuration.
 */
export const SOCIAL_PROVIDERS: Record<SocialProvider, { label: string; enabled: boolean }> = {
  google: { label: 'Google', enabled: true },
  apple: { label: 'Apple', enabled: true },
}
