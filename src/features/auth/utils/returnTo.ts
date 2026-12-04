export function getSafeReturnTo(search: URLSearchParams, fallback = '/account') {
  const value = search.get('returnTo')
  return value && value.startsWith('/') && !value.startsWith('//') ? value : fallback
}
