/**
 * Service Worker Registration for FARMANESIA-EVO
 * 
 * Handles service worker registration and lifecycle management
 * ensuring offline support and caching mechanisms work properly
 */

// Check if service workers are supported in this browser/environment
const isServiceWorkerSupported = 'serviceWorker' in navigator;

/**
 * Register the service worker for offline capabilities
 */
export async function registerServiceWorker(): Promise<void> {
  if (!isServiceWorkerSupported) {
    console.warn('Service workers are not supported in this browser.');
    return;
  }

  try {
    // Register the service worker
    const registration = await navigator.serviceWorker.register('/service-worker.js', {
      scope: '/'
    });

    console.log('Service worker registered successfully:', registration.scope);

    // Set up lifecycle handlers
    setupServiceWorkerLifecycle(registration);

    // Handle service worker updates
    handleServiceWorkerUpdates(registration);
  } catch (error) {
    console.error('Service worker registration failed:', error);
  }
}

/**
 * Set up service worker lifecycle handlers
 */
function setupServiceWorkerLifecycle(registration: ServiceWorkerRegistration): void {
  // Handle installation
  if (registration.installing) {
    console.log('Service worker is installing...');
  }

  // Handle state changes
  registration.addEventListener('updatefound', () => {
    const newWorker = registration.installing;

    if (!newWorker) return;

    newWorker.addEventListener('statechange', () => {
      console.log('Service worker state:', newWorker.state);
    });
  });

  // Handle controller change
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('Service worker controller changed');
  });
}

/**
 * Handle service worker updates
 */
function handleServiceWorkerUpdates(registration: ServiceWorkerRegistration): void {
  // Check for updates every hour
  setInterval(async () => {
    try {
      await registration.update();
      console.log('Service worker checked for updates');
    } catch (error) {
      console.error('Error checking for service worker updates:', error);
    }
  }, 60 * 60 * 1000); // 1 hour
}

/**
 * Manually trigger background sync for offline operations
 */
export async function triggerBackgroundSync(syncTag: string = 'farmanesia-offline-operations'): Promise<boolean> {
  if (!isServiceWorkerSupported) {
    console.warn('Service workers are not supported in this browser.');
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    
    // Check if background sync is supported
    if ('sync' in registration) {
      // TypeScript doesn't recognize the sync API by default, use any type
      const syncManager = (registration as any).sync;
      await syncManager.register(syncTag);
      console.log(`Background sync registered: ${syncTag}`);
      return true;
    } else {
      console.warn('Background Sync API is not supported in this browser.');
      return false;
    }
  } catch (error) {
    console.error('Error triggering background sync:', error);
    return false;
  }
}

/**
 * Send a message to the active service worker
 */
export async function sendMessageToServiceWorker(message: any): Promise<any> {
  if (!isServiceWorkerSupported || !navigator.serviceWorker.controller) {
    console.warn('No active service worker found.');
    return null;
  }

  try {
    // Create a message channel
    const messageChannel = new MessageChannel();
    
    // Return a promise that resolves with the response
    return new Promise((resolve) => {
      messageChannel.port1.onmessage = (event) => {
        resolve(event.data);
      };

      // Send the message
      navigator.serviceWorker.controller.postMessage(message, [messageChannel.port2]);
    });
  } catch (error) {
    console.error('Error sending message to service worker:', error);
    return null;
  }
}

/**
 * Check if the application is currently operating in offline mode
 */
export function isOfflineMode(): boolean {
  return !navigator.onLine;
}

/**
 * Update the cache for a specific URL
 */
export async function updateCache(url: string, data: any): Promise<boolean> {
  if (!isServiceWorkerSupported) {
    return false;
  }

  try {
    const response = await sendMessageToServiceWorker({
      type: 'UPDATE_CACHE',
      url,
      data
    });

    return response?.success || false;
  } catch (error) {
    console.error('Error updating cache:', error);
    return false;
  }
}

/**
 * Clear specific cache or all caches
 */
export async function clearCache(url?: string): Promise<boolean> {
  if (!isServiceWorkerSupported) {
    return false;
  }

  try {
    const response = await sendMessageToServiceWorker({
      type: 'CLEAR_CACHE',
      url
    });

    return response?.success || false;
  } catch (error) {
    console.error('Error clearing cache:', error);
    return false;
  }
}

// Register service worker on module load
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    registerServiceWorker();
  });
}
