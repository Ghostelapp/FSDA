import { strict as assert } from 'node:assert';
import { afterEach, test } from 'node:test';
import { JSDOM } from 'jsdom';
import React from 'react';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
const { cleanup, render, screen, fireEvent } = await import('@testing-library/react');
const { Link, MemoryRouter, Navigate, Route, Routes, useParams } = await import('react-router-dom');
afterEach(cleanup);

function Course() {
  const { slug } = useParams();
  return <h1>Course: {slug.toUpperCase()}</h1>;
}

function RouterLab({ signedIn }) {
  return (
    <Routes>
      <Route path="/" element={<Link to="/courses/sql">Open SQL</Link>} />
      <Route path="/courses/:slug" element={<Course />} />
      <Route path="/account" element={signedIn ? <h1>Account</h1> : <Navigate to="/login" replace />} />
      <Route path="/login" element={<h1>Sign in</h1>} />
      <Route path="*" element={<h1>404 · Page not found</h1>} />
    </Routes>
  );
}

function open(path, signedIn = false) {
  return render(<MemoryRouter initialEntries={[path]}><RouterLab signedIn={signedIn} /></MemoryRouter>);
}

test('following a course link renders the course from its real route parameter', async () => {
  open('/');
  fireEvent.click(screen.getByRole('link', { name: 'Open SQL' }));
  assert.ok(await screen.findByRole('heading', { name: 'Course: SQL' }));
});

test('an unknown URL renders a 404 view', () => {
  open('/missing');
  assert.ok(screen.getByRole('heading', { name: '404 · Page not found' }));
});

test('a signed-out visit redirects to login while a signed-in visit sees the account', async () => {
  const anonymous = open('/account');
  assert.ok(await screen.findByRole('heading', { name: 'Sign in' }));
  anonymous.unmount();
  open('/account', true);
  assert.ok(screen.getByRole('heading', { name: 'Account' }));
});
