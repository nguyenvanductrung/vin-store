export const clarityEvents = [
  'product_view',
  'contact_phone_click',
  'contact_zalo_click',
  'contact_facebook_click',
  'contact_directions_click',
  'valuation_start',
  'valuation_submit_attempt',
  'valuation_submit_success',
  'valuation_validation_error',
  'valuation_upload_error',
  'valuation_submit_error',
] as const;

export type ClarityEvent = (typeof clarityEvents)[number];
type ClarityEventArgs = [command: 'event', name: ClarityEvent];
type ClarityFunction = ((...args: ClarityEventArgs) => void) & { q?: ClarityEventArgs[] };
const maxQueuedEvents = 100;

declare global {
  interface Window {
    clarity?: ClarityFunction;
  }
}

export function trackClarityEvent(event: ClarityEvent): void {
  if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_CLARITY_ENABLED !== 'true') return;

  const allowedHosts = (process.env.NEXT_PUBLIC_CLARITY_ALLOWED_HOSTS ?? '')
    .split(',')
    .map((host) => host.trim().toLowerCase());
  if (!allowedHosts.includes(window.location.hostname.toLowerCase())) return;

  if (!window.clarity) {
    const clarityStub = ((...args: ClarityEventArgs) => {
      if (clarityStub.q && clarityStub.q.length < maxQueuedEvents) clarityStub.q.push(args);
    }) as ClarityFunction;
    clarityStub.q = [];
    window.clarity = clarityStub;
  }

  window.clarity('event', event);
}
