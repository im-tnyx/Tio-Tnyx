import { defaults, parsePreferences, type Preferences } from './model';
export const preferenceKey = 'tnyx.preview.appearance.v1';
export type StoragePort = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};
export function bounded<T>(operation: Promise<T>, ms = 3000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Operation timed out')),
      ms,
    );
    operation.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        reject(new Error('Operation unavailable'));
      },
    );
  });
}
export class PreferenceStore {
  private state = {
    preferences: { ...defaults },
    hydrated: false,
    saving: false,
    error: '',
  };
  private listeners = new Set<() => void>();
  private queue: Promise<void> = Promise.resolve();
  private revision = 0;
  private hydration?: Promise<void>;
  constructor(private storage: StoragePort) {}
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private publish(patch: Partial<typeof this.state>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn());
  }
  hydrate = () => (this.hydration ??= this.read());
  private async read() {
    try {
      const raw = await bounded(this.storage.getItem(preferenceKey));
      this.publish({ preferences: parsePreferences(raw), hydrated: true });
    } catch {
      this.publish({
        hydrated: true,
        error:
          'Saved appearance could not be read. Using defaults; new choices may overwrite saved preferences.',
      });
    }
  }
  update = (patch: Partial<Preferences>) => {
    if (!this.state.hydrated) return;
    // Runtime validation protects even callers outside the typed UI.
    const preferences = parsePreferences(
      JSON.stringify({ version: 1, ...this.state.preferences, ...patch }),
    );
    this.publish({ preferences });
    this.save(preferences);
  };
  retrySave = () => {
    if (this.state.hydrated) this.save(this.state.preferences);
  };
  reset = () => this.update(defaults);
  private save(preferences: Preferences) {
    const revision = ++this.revision;
    this.publish({ saving: true, error: '' });
    const watchdog = setTimeout(() => {
      if (revision === this.revision)
        this.publish({
          error:
            'Saving is delayed. Choices remain active; retries wait for storage to avoid stale writes. Restart if storage stays unavailable.',
        });
    }, 5000);
    this.queue = this.queue.then(async () => {
      try {
        // Do not timeout a write and race its late completion against newer writes.
        await this.storage.setItem(
          preferenceKey,
          JSON.stringify({ version: 1, ...preferences }),
        );
        if (revision === this.revision)
          this.publish({ saving: false, error: '' });
      } catch {
        if (revision === this.revision)
          this.publish({
            saving: false,
            error:
              'Appearance is active but could not be saved. Retry to keep it after restart.',
          });
      } finally {
        clearTimeout(watchdog);
      }
    });
  }
}
