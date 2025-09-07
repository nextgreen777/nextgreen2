import { useEffect } from 'react';
import { useLocation } from 'wouter';

const ROUTE_STORAGE_KEY = 'screenTrade:lastRoute';

// Routes that require authentication
const PROTECTED_ROUTES = [
  '/dashboard',
  '/swing-trading', 
  '/scalp-trading',
  '/trade-reviews',
  '/learning',
  '/journal',
  '/settings',
  '/gestao',
  '/financial-manager',
  '/binary-options',
  '/plans'
];

// Routes that should not be persisted
const EXCLUDED_ROUTES = [
  '/',
  '/admin/login'
];

export function useRoutePersistence() {
  const [location, setLocation] = useLocation();

  // Save current route to localStorage whenever it changes
  useEffect(() => {
    if (location && !EXCLUDED_ROUTES.includes(location)) {
      localStorage.setItem(ROUTE_STORAGE_KEY, location);
    }
  }, [location]);

  // Restore saved route on app initialization
  const restoreRoute = () => {
    try {
      const savedRoute = localStorage.getItem(ROUTE_STORAGE_KEY);
      if (!savedRoute || savedRoute === location || EXCLUDED_ROUTES.includes(savedRoute)) {
        return;
      }

      // Check if route requires authentication
      if (PROTECTED_ROUTES.includes(savedRoute)) {
        const savedAuth = localStorage.getItem("screenTrade:auth");
        if (!savedAuth) {
          // User not logged in, don't restore protected route
          return;
        }
      }

      // Restore the route
      setLocation(savedRoute);
    } catch (error) {
      console.error('Error restoring route:', error);
    }
  };

  // Clear saved route (useful for logout)
  const clearSavedRoute = () => {
    try {
      localStorage.removeItem(ROUTE_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing saved route:', error);
    }
  };

  return { restoreRoute, clearSavedRoute };
}