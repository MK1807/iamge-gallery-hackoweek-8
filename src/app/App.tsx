import { useEffect } from 'react';
import { Gallery } from './components/Gallery';
import { Toaster } from './components/ui/sonner';

export default function App() {
  useEffect(() => {
    // Enable dark mode by default
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <>
      <Gallery />
      <Toaster richColors position="top-right" />
    </>
  );
}