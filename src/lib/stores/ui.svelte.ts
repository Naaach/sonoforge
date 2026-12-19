export type ToastTone = 'info' | 'ok' | 'warn';

export interface ToastItem {
  id: number;
  text: string;
  tone: ToastTone;
}

class ToastStore {
  items = $state<ToastItem[]>([]);
  private seq = 0;

  push(text: string, tone: ToastTone = 'info'): void {
    const id = ++this.seq;
    this.items = [...this.items, { id, text, tone }];
    if (typeof window !== 'undefined') {
      window.setTimeout(() => this.dismiss(id), 3200);
    }
  }

  dismiss(id: number): void {
    this.items = this.items.filter((t) => t.id !== id);
  }
}

export const toasts = new ToastStore();
