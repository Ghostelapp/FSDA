import CourseForm from './course-form.jsx';
import { readCourses } from './db.js';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default function Page() {
  return (
    <>
      <h1>Course catalogue</h1>
      <ul>{readCourses().map(({ id, title }) => <li key={id}>{title}</li>)}</ul>
      <CourseForm />
    </>
  );
}
