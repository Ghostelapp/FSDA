'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { insertCourse } from './db.js';

export async function createCourse(_previousState, formData) {
  // The workshop gives its admin an opaque test session. In a real app, obtain
  // the role from your session store after verifying the session.
  const adminSession = process.env.FSDA_NEXT_LAB_ADMIN_SESSION;
  const session = (await cookies()).get('fsda_lab_session')?.value;
  if (!adminSession || session !== adminSession) return 'Only an admin can create courses.';

  const rawTitle = formData.get('title');
  const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
  if (title.length < 2 || title.length > 120) return 'Enter a title between 2 and 120 characters.';

  insertCourse(title);
  revalidatePath('/');
  return 'Course created.';
}
