'use client';

import { useEffect } from 'react';
import { trackClarityEvent } from '@/lib/clarity';

const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim() ?? '';
const enabled = process.env.NEXT_PUBLIC_CLARITY_ENABLED === 'true';
const allowedHosts = (process.env.NEXT_PUBLIC_CLARITY_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean);

export default function ClarityAnalytics() {
  useEffect(() => {
    if (!enabled || !/^[a-zA-Z0-9]+$/.test(projectId) || !allowedHosts.includes(window.location.hostname.toLowerCase())) return;

    if (!document.getElementById('microsoft-clarity')) {
      const bootstrap = document.createElement('script');
      bootstrap.id = 'microsoft-clarity';
      bootstrap.textContent = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(projectId)});`;
      document.head.appendChild(bootstrap);
    }

    const handleContactClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!link) return;

      const href = link.href.toLowerCase();
      if (href.startsWith('tel:')) trackClarityEvent('contact_phone_click');
      else if (href.includes('zalo.me') || href.includes('zalo.app')) trackClarityEvent('contact_zalo_click');
      else if (href.includes('facebook.com') || href.includes('fb.com')) trackClarityEvent('contact_facebook_click');
      else if (href.includes('google.com/maps') || href.includes('maps.google.')) trackClarityEvent('contact_directions_click');
    };

    document.addEventListener('click', handleContactClick, true);
    return () => document.removeEventListener('click', handleContactClick, true);
  }, []);

  return null;
}
