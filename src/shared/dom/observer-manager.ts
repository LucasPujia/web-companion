export class ObserverManager {
  private readonly observers: MutationObserver[] = [];

  create(target: Node, callback: MutationCallback, options: MutationObserverInit): MutationObserver {
    const observer = new MutationObserver(callback);
    observer.observe(target, options);
    this.observers.push(observer);
    return observer;
  }

  disconnectAll(): void {
    for (const observer of this.observers) {
      observer.disconnect();
    }

    this.observers.length = 0;
  }
}
