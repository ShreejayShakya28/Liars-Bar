export class InMemoryTurnTimer {
  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  startTimer(roomId: string, callback: () => void, ms: number) {
    this.clearTimer(roomId);
    const timer = setTimeout(() => {
      callback();
      this.timers.delete(roomId);
    }, ms);
    this.timers.set(roomId, timer);
  }

  clearTimer(roomId: string) {
    const existing = this.timers.get(roomId);
    if (existing) {
      clearTimeout(existing);
      this.timers.delete(roomId);
    }
  }
}
