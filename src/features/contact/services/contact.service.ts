import type { ContactFormValues } from '../types/contact.types'

/**
 * Sends the contact message.
 * TODO: replace the body with the real API call once the endpoint exists,
 * e.g. `await api.post('/contact', values)`. It must throw on failure.
 */
export async function sendContactMessage(values: ContactFormValues): Promise<void> {
  void values
  await new Promise((resolve) => setTimeout(resolve, 600))
}
