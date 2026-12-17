import {
  defaults,
  parsePreferences,
  readStoredPreferences,
  type Preferences,
} from './model';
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
    // Compatibility: the first read attempt settled, not proof of a known base.
    hydrated: false,
    readStatus: 'reading' as 'reading' | 'ready' | 'error',
    readError: '',
    saveError: '',
    pendingChanges: false,
    saving: false,
    saved: false,
    error: '',
  };
  private listeners = new Set<() => void>();
  private queue: Promise<void> = Promise.resolve();
  private revision = 0;
  private readGeneration = 0;
  private baseKnown = false;
  private pendingPatch: Partial<Preferences> = {};
  private hydration?: Promise<void>;
  private reading?: Promise<void>;
  constructor(private storage: StoragePort) {}
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private publish(patch: Partial<typeof this.state>) {
    const state = { ...this.state, ...patch };
    this.state = { ...state, error: state.readError || state.saveError };
    this.listeners.forEach((fn) => fn());
  }
  hydrate = () => (this.hydration ??= this.startRead());
  retryRead = () => {
    if (this.baseKnown) return Promise.resolve();
    return this.startRead();
  };
  private startRead() {
    if (this.reading) return this.reading;
    const generation = ++this.readGeneration;
    this.publish({ readStatus: 'reading', readError: '' });
    const operation = this.read(generation);
    this.reading = operation;
    void operation.then(() => {
      if (this.reading === operation) this.reading = undefined;
    });
    return operation;
  }
  private async read(generation: number) {
    try {
      const raw = await bounded(this.storage.getItem(preferenceKey));
      if (generation !== this.readGeneration) return;
      const stored = readStoredPreferences(raw);
      if (!stored.ok) {
        this.publish({
          hydrated: true,
          readStatus: 'error',
          readError:
            'Saved appearance could not be read or uses an unsupported format. Temporary choices are not saved. Retry reading preferences or explicitly reset.',
        });
        return;
      }
      const preferences = parsePreferences(
        JSON.stringify({
          version: 1,
          ...stored.preferences,
          ...this.pendingPatch,
        }),
      );
      this.baseKnown = true;
      this.pendingPatch = {};
      // Recovery merges deliberate choices only in memory; it never writes.
      this.publish({
        preferences,
        hydrated: true,
        readStatus: 'ready',
        readError: '',
      });
    } catch {
      if (generation !== this.readGeneration) return;
      this.publish({
        hydrated: true,
        readStatus: 'error',
        readError:
          'Saved appearance could not be read. Temporary choices are not saved. Retry reading preferences or explicitly reset.',
      });
    }
  }
  update = (patch: Partial<Preferences>) => {
    if (!this.state.hydrated) return;
    const fields = (Object.keys(defaults) as (keyof Preferences)[]).filter(
      (key) => Object.hasOwn(patch, key),
    );
    if (fields.length === 0) return;
    const preferences = parsePreferences(
      JSON.stringify({ version: 1, ...this.state.preferences, ...patch }),
    );
    if (
      this.baseKnown &&
      Object.keys(defaults).every((key) => {
        const field = key as keyof Preferences;
        return preferences[field] === this.state.preferences[field];
      })
    )
      return;
    if (!this.baseKnown) {
      // Record only deliberately selected fields, never the temporary defaults.
      for (const key of fields) {
        this.pendingPatch = { ...this.pendingPatch, [key]: preferences[key] };
      }
    }
    this.revision++;
    this.publish({
      preferences,
      pendingChanges: true,
      saved: false,
      saveError: '',
    });
    if (this.baseKnown) this.save(preferences, this.revision);
  };
  retrySave = () => {
    if (!this.baseKnown || !this.state.pendingChanges || this.state.saving)
      return;
    this.save(this.state.preferences, this.revision);
  };
  reset = () => {
    if (!this.state.hydrated) return;
    // An explicit full replacement invalidates any outstanding recovery read.
    this.readGeneration++;
    this.reading = undefined;
    this.baseKnown = true;
    this.pendingPatch = {};
    this.revision++;
    const preferences = { ...defaults };
    this.publish({
      preferences,
      readStatus: 'ready',
      readError: '',
      saveError: '',
      pendingChanges: true,
      saved: false,
    });
    this.save(preferences, this.revision);
  };
  private save(preferences: Preferences, revision: number) {
    this.publish({ saving: true, saveError: '' });
    const watchdog = setTimeout(() => {
      if (revision === this.revision)
        this.publish({
          saveError:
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
          this.publish({
            saving: false,
            saveError: '',
            pendingChanges: false,
            saved: true,
          });
      } catch {
        if (revision === this.revision)
          this.publish({
            saving: false,
            saveError:
              'Appearance is active but could not be saved. Retry saving to keep it after restart.',
          });
      } finally {
        clearTimeout(watchdog);
      }
    });
  }
}
