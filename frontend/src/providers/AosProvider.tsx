'use client';

import { useEffect } from 'react';

export function AosProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Do not download animation code on small screens or when motion is reduced.
    if (window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches) return;
    let active = true;
    import('aos').then((AOS) => {
      if (!active) return;
      AOS.init({
        once: true, // Animasyon sadece 1 kez
        duration: 600, // Hızlı animasyon (performance)
        easing: 'ease-out-cubic',
        disable: 'mobile', // Mobilde disable (performance boost)
        offset: 100,
      });
    });
    return () => { active = false; };
  }, []);

  return <>{children}</>;
}
