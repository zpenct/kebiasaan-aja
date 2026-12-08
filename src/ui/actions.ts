import { saveHabit } from '../storage/db';
import type { Habit } from '../domain/types';
import { showError } from './notify';

/** Simpan satu kebiasaan ke IndexedDB. Menampilkan galat bila gagal. */
export async function persistHabit(h: Habit): Promise<boolean> {
  const res = await saveHabit(h);
  if (!res.ok) {
    showError(res.error);
    return false;
  }
  return true;
}
