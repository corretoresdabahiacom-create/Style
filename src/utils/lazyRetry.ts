import { lazy, ComponentType } from 'react';

/**
 * A wrapper around React.lazy that retries the import if it fails.
 * This is useful for handling ChunkLoadErrors that occur when a new version of the app is deployed
 * and the user's browser tries to load an old chunk that no longer exists.
 */
export function lazyRetry<T extends ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>,
  name: string
): ReturnType<typeof lazy> {
  return lazy(async () => {
    const hasRetried = window.sessionStorage.getItem(`retry-lazy-${name}`);

    try {
      const result = await componentImport();
      window.sessionStorage.removeItem(`retry-lazy-${name}`);
      return result;
    } catch (error) {
      if (!hasRetried) {
        window.sessionStorage.setItem(`retry-lazy-${name}`, 'true');
        window.location.reload();
        return new Promise(() => {}); // Never resolves, page will reload
      }
      throw error;
    }
  });
}
