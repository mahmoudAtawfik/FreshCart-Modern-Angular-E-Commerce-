import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export interface IToast {
  id: number;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root',
})
export class ToastrService {
  private readonly platformId = inject(PLATFORM_ID);
  toasts = signal<IToast[]>([]);
  private counter = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  show(message: string, title: string, type: 'success' | 'error' | 'info' = 'info', duration = 3000): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const id = ++this.counter;
    this.toasts.update((list) => [...list, { id, title, message, type }]);

    const timer = setTimeout(() => {
      this.remove(id);
    }, duration);
    this.timers.set(id, timer);
  }

  success(message: string, title = 'Success'): void {
    this.show(message, title, 'success');
  }

  error(message: string, title = 'Error'): void {
    this.show(message, title, 'error');
  }

  remove(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
