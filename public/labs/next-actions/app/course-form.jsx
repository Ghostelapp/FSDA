'use client';

import { useActionState } from 'react';
import { createCourse } from './actions.js';

export default function CourseForm() {
  const [message, submit, pending] = useActionState(createCourse, '');
  return (
    <form action={submit}>
      <label htmlFor="title">Course title</label>
      <input id="title" name="title" />
      <button disabled={pending}>Create course</button>
      <p role="status">{message}</p>
    </form>
  );
}
