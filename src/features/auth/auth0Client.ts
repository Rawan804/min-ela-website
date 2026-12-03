import { Auth0Client } from '@auth0/auth0-spa-js'
import { env } from '../../app/config/env'
import { useAuthStore } from '../../app/store/useAuthStore'

let client: Auth0Client | null = null

export function isAuth0Configured() {
  return Boolean(env.auth0Domain && env.auth0ClientId && env.auth0Audience)
}

export async function getApiAccessToken() {
  const token = await getAuth0Client().getTokenSilently()
  if (!token) throw new Error('AUTH0_ACCESS_TOKEN_MISSING')
  useAuthStore.getState().setToken(token)
  return token
}

/** Bypasses the token cache once, e.g. after the API answered 401 for a token the SDK still considers fresh. */
export async function refreshApiAccessToken() {
  const token = await getAuth0Client().getTokenSilently({ cacheMode: 'off' })
  if (!token) throw new Error('AUTH0_ACCESS_TOKEN_MISSING')
  useAuthStore.getState().setToken(token)
  return token
}

export function getAuth0Client() {
  const { auth0Domain: domain, auth0ClientId: clientId, auth0Audience: audience } = env
  if (!domain || !clientId || !audience) throw new Error('AUTH0_CONFIGURATION_MISSING')
  if (!client) {
    client = new Auth0Client({
      domain,
      clientId,
      cacheLocation: 'memory',
      useRefreshTokens: true,
      useRefreshTokensFallback: true,
      authorizationParams: {
        audience,
        scope: 'openid profile email offline_access',
        redirect_uri: new URL('/auth/callback', window.location.origin).href,
      },
    })
  }
  return client
}

export async function beginAuth0Login(options: {
  returnTo: string
  signUp?: boolean
  connection?: string
  loginHint?: string
  maxAge?: number
}) {
  const auth0 = getAuth0Client()
  await auth0.loginWithRedirect({
    appState: { returnTo: options.returnTo },
    authorizationParams: {
      ...(options.connection ? { connection: options.connection } : {}),
      ...(options.loginHint ? { login_hint: options.loginHint } : {}),
      ...(options.signUp ? { screen_hint: 'signup' } : {}),
      ...(options.maxAge !== undefined ? { max_age: options.maxAge } : {}),
      ...(options.signUp && env.auth0DatabaseConnection ? { connection: env.auth0DatabaseConnection } : {}),
    },
  })
}

function getReturnTo(appState: unknown) {
  if (typeof appState !== 'object' || appState === null || !('returnTo' in appState)) return '/account'
  const value = appState.returnTo
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/account'
}

export async function completeAuth0Callback() {
  const auth0 = getAuth0Client()
  const result = await auth0.handleRedirectCallback()
  await getApiAccessToken()
  return getReturnTo(result.appState)
}

function getAuth0ErrorCode(error: unknown) {
  if (typeof error !== 'object' || error === null || !('error' in error)) return null
  return typeof error.error === 'string' ? error.error : null
}

export async function restoreAuth0Session() {
  try {
    await getApiAccessToken()
  } catch (error) {
    useAuthStore.getState().setToken(null)
    if (['login_required', 'consent_required', 'interaction_required'].includes(getAuth0ErrorCode(error) ?? '')) return
    throw error
  }
}

export async function logoutFromAuth0() {
  useAuthStore.getState().setToken(null)
  const auth0 = getAuth0Client()
  await auth0.logout({ logoutParams: { returnTo: window.location.origin } })
}
