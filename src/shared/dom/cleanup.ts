import type { DestroyFn } from '@core/types';

export class CleanupBag {
  private readonly cleaners: DestroyFn[] = [];

  add(cleaner: DestroyFn | undefined): void {
    if (!cleaner) {
      return;
    }

    this.cleaners.push(cleaner);
  }

  async flush(): Promise<void> {
    const pending = [...this.cleaners].reverse();
    this.cleaners.length = 0;

    for (const cleaner of pending) {
      await cleaner();
    }
  }
}
