import { $ } from './dom';

let timer: ReturnType<typeof setTimeout> | undefined;

/** Tampilkan pesan galat di bagian atas aplikasi. */
export function showError(message: string): void {
  const el = $('#appError');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    el.hidden = true;
  }, 8000);
}
