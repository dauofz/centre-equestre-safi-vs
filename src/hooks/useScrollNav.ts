import { useState, useEffect, useRef } from 'react';

export function useScrollNav() {
  const [showNav, setShowNav] = useState(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDiff = Math.abs(currentScrollY - lastScrollYRef.current);
      
      if (scrollDiff > 80) {
        if (currentScrollY > lastScrollYRef.current && currentScrollY > 400) {
          setShowNav(false);
        } else if (currentScrollY < lastScrollYRef.current) {
          setShowNav(true);
        }
        lastScrollYRef.current = currentScrollY;
      }
      
      if (currentScrollY < 100) {
        setShowNav(true);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return { showNav, setShowNav };
}
