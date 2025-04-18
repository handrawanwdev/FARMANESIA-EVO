import { useEffect, useState } from 'react';

/**
 * ClientOnly component
 * 
 * Ensures that children are only rendered on the client-side, not during SSR.
 * This is useful for components that use browser-only APIs or libraries like Chart.js.
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child elements to render on client-side only
 * @param {React.ReactNode} props.fallback - Optional component to render during SSR or before hydration (e.g., loading skeleton)
 * @returns {React.ReactNode} - The children wrapped in client-only rendering
 */
const ClientOnly = ({ children, fallback = null }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Return fallback or null during SSR and first client render to avoid hydration errors
  if (!isClient) {
    return fallback;
  }

  // Return children once client-side rendering is confirmed
  return children;
};

export default ClientOnly;
