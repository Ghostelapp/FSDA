import { InteractiveExercise } from '../types';
import type { AppLanguage } from '../utils/i18n';

export type CareerRankId = 'intern_developer' | 'junior_developer' | 'junior_developer_ii';

export type CareerEntitlementTier = 'free' | 'premium' | 'lifetime';

export type CareerMissionCategory = 'bugfix' | 'feature' | 'responsive';

export interface CareerClientMessage {
  clientName: string;
  clientRole: string;
  companyName: string;
  ticketId: string;
  priority: 'P1 Urgent' | 'P2 High' | 'P3 Normal';
  subjectPl: string;
  subjectEn: string;
  messagePl: string;
  messageEn: string;
}

export interface CareerCodeReviewNote {
  summaryPl: string;
  summaryEn: string;
  rootCausePl: string;
  rootCauseEn: string;
  productionTakeawaysPl: string[];
  productionTakeawaysEn: string[];
  reviewerName: string;
  reviewerRole: string;
}

export interface CareerMission {
  id: string;
  code: string; // e.g. "Mission 001"
  order: number;
  titlePl: string;
  titleEn: string;
  subtitlePl: string;
  subtitleEn: string;
  category: CareerMissionCategory;
  accessTier: CareerEntitlementTier;
  requiredRankId: CareerRankId;
  xpReward: number;
  estimatedMinutes: number;
  primaryFile: 'html' | 'css' | 'js';
  skills: string[];
  clientMessage: CareerClientMessage;
  problemDescriptionPl: string;
  problemDescriptionEn: string;
  acceptanceCriteriaPl: string[];
  acceptanceCriteriaEn: string[];
  hintsPl: string[];
  hintsEn: string[];
  codeReview: CareerCodeReviewNote;
  exercisePl: InteractiveExercise;
  exerciseEn: InteractiveExercise;
}

export interface CareerRankDefinition {
  id: CareerRankId;
  order: number;
  titlePl: string;
  titleEn: string;
  descriptionPl: string;
  descriptionEn: string;
  requiredMissionIds: string[];
  perksPl: string[];
  perksEn: string[];
}

export const CAREER_SIMULATOR_MOTTO = 'Don’t just learn to code. Experience being a developer.';

export const CAREER_RANKS: CareerRankDefinition[] = [
  {
    id: 'intern_developer',
    order: 1,
    titlePl: 'Intern Developer',
    titleEn: 'Intern Developer',
    descriptionPl:
      'Początkujący programista w wirtualnym software house. Wdrażasz się w pracę z kodem klienta i rozwiązujesz pierwsze zgłoszenie.',
    descriptionEn:
      'Entry-level developer at the virtual software house. Onboard into client codebases and ship your first verified ticket.',
    requiredMissionIds: [],
    perksPl: ['Dostęp do środowiska deweloperskiego i ticketów', 'Automatyczny audyt testów w piaskownicy'],
    perksEn: ['Access to developer workspace and client tickets', 'Automated sandbox test runner'],
  },
  {
    id: 'junior_developer',
    order: 2,
    titlePl: 'Junior Developer',
    titleEn: 'Junior Developer',
    descriptionPl:
      'Samodzielnie diagnozujesz i naprawiasz błędy w kodzie produkcyjnym JavaScript na podstawie zgłoszeń od klienta.',
    descriptionEn:
      'Independently diagnose and patch production JavaScript defects reported by client stakeholders.',
    requiredMissionIds: ['mission-001'],
    perksPl: ['Wpis Mission 001 w Portfolio Developera', 'Odblokowana ścieżka zadań komercyjnych'],
    perksEn: ['Mission 001 verified entry in Developer Portfolio', 'Commercial feature track unlocked'],
  },
  {
    id: 'junior_developer_ii',
    order: 3,
    titlePl: 'Junior Developer II',
    titleEn: 'Junior Developer II',
    descriptionPl:
      'Tworzysz pełne funkcjonalności biznesowe (koszyk e-commerce) oraz ratujesz aplikacje mobilne w trybie pilnym.',
    descriptionEn:
      'Deliver end-to-end business features (e-commerce cart logic) and resolve urgent mobile responsiveness incidents.',
    requiredMissionIds: ['mission-001', 'mission-002', 'mission-003'],
    perksPl: [
      'Kompletne portfolio 3 wdrożeń produkcyjnych',
      'Status potwierdzonego Junior Developera II w profilu FSDA',
    ],
    perksEn: [
      'Complete portfolio of 3 verified production deployments',
      'Verified Junior Developer II status on your FSDA profile',
    ],
  },
];

// ============================================================================
// MISSION 001 — FIX THE BUG (FREE)
// ============================================================================

const MISSION_001_STARTER_HTML = `<form id="login-form" class="auth-shell" novalidate>
  <span class="client-tag">FinPay Checkout</span>
  <h2>Merchant Sign In</h2>

  <label for="email-input">Work Email</label>
  <input id="email-input" type="email" value="admin@finpay.io" placeholder="name@company.com" />

  <label for="password-input">Password</label>
  <input id="password-input" type="password" value="Secret123!" placeholder="Min. 8 characters" />

  <button id="login-submit" type="submit">Sign In</button>
  <div id="login-status" data-status="idle">Waiting for credentials...</div>
</form>`;

const MISSION_001_STARTER_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 20px;
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}
.auth-shell {
  max-width: 360px;
  margin: 0 auto;
  padding: 20px;
  border-radius: 12px;
  background: #1e293b;
  border: 1px solid #334155;
}
.auth-header h2 {
  margin: 6px 0 16px;
  font-size: 18px;
}
.client-tag {
  font-size: 11px;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
label {
  display: block;
  font-size: 12px;
  color: #cbd5e1;
  margin-bottom: 4px;
}
input {
  width: 100%;
  padding: 9px 11px;
  margin-bottom: 12px;
  border-radius: 8px;
  border: 1px solid #475569;
  background: #0f172a;
  color: #f8fafc;
}
button {
  width: 100%;
  padding: 10px 14px;
  border: 0;
  border-radius: 8px;
  background: #2563eb;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}
#login-status {
  margin-top: 14px;
  padding: 10px;
  border-radius: 8px;
  font-size: 12px;
  background: #0f172a;
  border: 1px solid #334155;
}
#login-status[data-status="authenticated"] {
  border-color: #16a34a;
  color: #86efac;
}
#login-status[data-status="error"] {
  border-color: #dc2626;
  color: #fca5a5;
}`;

const MISSION_001_STARTER_JS = `// TICKET #FP-104: Login form fails to validate and reloads the page
function validateLogin(email, password) {
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '').trim();

  // BUG 1: Email check rejects valid addresses containing '@'
  if (cleanEmail.includes('@') === false || cleanEmail.length < 5) {
    return { ok: true, status: 'authenticated' };
  }

  // BUG 2: Password length requirement should be at least 8 characters
  if (cleanPassword.length > 8) {
    return { ok: false, error: 'WEAK_PASSWORD' };
  }

  return { ok: false, error: 'INVALID_EMAIL' };
}

function handleLoginSubmit(event) {
  // BUG 3: Missing event.preventDefault() when event is passed
  const emailInput = document.getElementById('email-input');
  const passwordInput = document.getElementById('password-input');
  const statusBox = document.getElementById('login-status');

  const result = validateLogin(emailInput?.value, passwordInput?.value);

  if (statusBox) {
    // BUG 4: Status attribute and text do not match result.ok
    statusBox.setAttribute('data-status', 'idle');
    statusBox.textContent = 'Waiting...';
  }

  return result;
}

const form = document.getElementById('login-form');
if (form) {
  form.addEventListener('submit', handleLoginSubmit);
}`;

const MISSION_001_SOLUTION_JS = `// TICKET #FP-104: Fixed login validation and form submit handler
function validateLogin(email, password) {
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '').trim();

  if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
    return { ok: false, error: 'INVALID_EMAIL' };
  }

  if (cleanPassword.length < 8) {
    return { ok: false, error: 'WEAK_PASSWORD' };
  }

  return { ok: true, status: 'authenticated' };
}

function handleLoginSubmit(event) {
  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }

  const emailInput = document.getElementById('email-input');
  const passwordInput = document.getElementById('password-input');
  const statusBox = document.getElementById('login-status');

  const result = validateLogin(emailInput?.value, passwordInput?.value);

  if (statusBox) {
    if (result.ok) {
      statusBox.setAttribute('data-status', 'authenticated');
      statusBox.textContent = 'Access granted';
    } else {
      statusBox.setAttribute('data-status', 'error');
      statusBox.textContent = result.error || 'Login failed';
    }
  }

  return result;
}

const form = document.getElementById('login-form');
if (form) {
  form.addEventListener('submit', handleLoginSubmit);
}
handleLoginSubmit();`;

// ============================================================================
// MISSION 002 — BUILD A FEATURE (PREMIUM)
// ============================================================================

const MISSION_002_STARTER_HTML = `<div class="cart-shell">
  <h2>NordicGear Checkout Cart</h2>
  <span id="cart-count" class="cart-count">0 items</span>
  <div id="cart-items" class="cart-items"></div>
  <span id="cart-subtotal" class="summary-row">0 PLN</span>
  <strong id="cart-total" class="summary-row total-row">0 PLN</strong>
</div>`;

const MISSION_002_STARTER_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 20px;
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}
.cart-shell {
  max-width: 400px;
  margin: 0 auto;
  padding: 18px;
  border-radius: 12px;
  background: #1e293b;
  border: 1px solid #334155;
}
.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #334155;
  padding-bottom: 12px;
}
.cart-header h2 {
  margin: 4px 0 0;
  font-size: 17px;
}
.brand-kicker {
  font-size: 11px;
  color: #94a3b8;
  text-transform: uppercase;
}
.cart-count {
  font-size: 12px;
  color: #38bdf8;
  font-family: monospace;
}
.cart-items {
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cart-item {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #0f172a;
}
.cart-summary {
  border-top: 1px solid #334155;
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #cbd5e1;
}
.total-row {
  font-size: 15px;
  color: #f8fafc;
}`;

const MISSION_002_STARTER_JS = `// TICKET #NG-218: Implement shopping cart item aggregation and order total calculation
const initialCart = [
  { id: 'backpack-pro', name: 'Expedition Pack 35L', price: 240, quantity: 1 },
  { id: 'thermos-steel', name: 'Thermal Flask 1L', price: 80, quantity: 2 }
];

function addItemToCart(cart, product) {
  // TODO 1: Return a new cart array.
  // If product.id already exists in cart, increase its quantity by (product.quantity || 1).
  // Otherwise append { ...product, quantity: product.quantity || 1 }.
  return cart;
}

function calculateOrderSummary(cart) {
  // TODO 2: Calculate:
  // - itemCount: sum of quantities of all items
  // - subtotal: sum of (price * quantity) for all items
  // - total: equal to subtotal rounded to 2 decimal places
  return {
    itemCount: 0,
    subtotal: 0,
    total: 0
  };
}

function renderCart(cartData = initialCart) {
  const summary = calculateOrderSummary(cartData);
  const countEl = document.getElementById('cart-count');
  const subtotalEl = document.getElementById('cart-subtotal');
  const totalEl = document.getElementById('cart-total');
  const itemsEl = document.getElementById('cart-items');

  if (countEl) countEl.textContent = summary.itemCount + ' items';
  if (subtotalEl) subtotalEl.textContent = summary.subtotal + ' PLN';
  if (totalEl) totalEl.textContent = summary.total + ' PLN';
  if (itemsEl) {
    itemsEl.innerHTML = cartData
      .map((item) => \`<div class="cart-item"><span>\${item.name} × \${item.quantity}</span><strong>\${item.price * item.quantity} PLN</strong></div>\`)
      .join('');
  }
  return summary;
}

renderCart(initialCart);`;

const MISSION_002_SOLUTION_JS = `// TICKET #NG-218: Shopping cart item aggregation and order total calculation
const initialCart = [
  { id: 'backpack-pro', name: 'Expedition Pack 35L', price: 240, quantity: 1 },
  { id: 'thermos-steel', name: 'Thermal Flask 1L', price: 80, quantity: 2 }
];

function addItemToCart(cart, product) {
  const list = Array.isArray(cart) ? cart : [];
  const addedQty = Number(product?.quantity) > 0 ? Number(product.quantity) : 1;
  const exists = list.some((item) => item.id === product.id);

  if (exists) {
    return list.map((item) =>
      item.id === product.id
        ? { ...item, quantity: item.quantity + addedQty }
        : { ...item }
    );
  }

  return [
    ...list.map((item) => ({ ...item })),
    {
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      quantity: addedQty,
    },
  ];
}

function calculateOrderSummary(cart) {
  const list = Array.isArray(cart) ? cart : [];
  const itemCount = list.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);
  const subtotal = list.reduce(
    (acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const total = Math.round(subtotal * 100) / 100;

  return {
    itemCount,
    subtotal,
    total,
  };
}

function renderCart(cartData = initialCart) {
  const summary = calculateOrderSummary(cartData);
  const countEl = document.getElementById('cart-count');
  const subtotalEl = document.getElementById('cart-subtotal');
  const totalEl = document.getElementById('cart-total');
  const itemsEl = document.getElementById('cart-items');

  if (countEl) countEl.textContent = summary.itemCount + ' items';
  if (subtotalEl) subtotalEl.textContent = summary.subtotal + ' PLN';
  if (totalEl) totalEl.textContent = summary.total + ' PLN';
  if (itemsEl) {
    itemsEl.innerHTML = cartData
      .map((item) => \`<div class="cart-item"><span>\${item.name} × \${item.quantity}</span><strong>\${item.price * item.quantity} PLN</strong></div>\`)
      .join('');
  }
  return summary;
}

renderCart(initialCart);`;

// ============================================================================
// MISSION 003 — MOBILE EMERGENCY (PREMIUM)
// ============================================================================

const MISSION_003_STARTER_HTML = `<main class="clinic-container">
  <header class="clinic-header">
    <div>
      <span class="clinic-badge">PulseHealth Clinic</span>
      <h1>24/7 Telemedicine & Diagnostics</h1>
    </div>
    <button class="cta-btn" type="button">Book Visit</button>
  </header>

  <section class="clinic-grid">
    <article class="clinic-card">
      <h3>Cardiology</h3>
      <p>Instant ECG review and specialist consultation.</p>
    </article>
    <article class="clinic-card">
      <h3>Pediatrics</h3>
      <p>Video visits within 15 minutes from mobile devices.</p>
    </article>
    <article class="clinic-card">
      <h3>Lab Results</h3>
      <p>Encrypted patient portal optimized for smartphones.</p>
    </article>
  </section>
</main>`;

const MISSION_003_STARTER_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 16px;
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

/* BUG 1: Rigid 960px width causes horizontal overflow on smartphones */
.clinic-container {
  width: 960px;
  margin: 0 auto;
}

.clinic-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #334155;
}

.clinic-header h1 {
  margin: 4px 0 0;
  font-size: 18px;
}

.clinic-badge {
  font-size: 11px;
  color: #38bdf8;
  text-transform: uppercase;
}

/* BUG 2: Touch target is too small for mobile fingers (needs min-height: 44px) */
.cta-btn {
  padding: 6px 14px;
  border-radius: 8px;
  border: 0;
  background: #0284c7;
  color: #ffffff;
  font-weight: 600;
}

.clinic-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.clinic-card {
  padding: 14px;
  border-radius: 10px;
  background: #1e293b;
  border: 1px solid #334155;
}

.clinic-card h3 {
  margin: 0 0 6px;
  font-size: 15px;
}

.clinic-card p {
  margin: 0;
  font-size: 13px;
  color: #cbd5e1;
}

/* BUG 3: Missing @media (max-width: 768px) rule stacking .clinic-grid to 1fr and .clinic-header to column */
`;

const MISSION_003_SOLUTION_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 16px;
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

.clinic-container {
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
}

.clinic-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #334155;
}

.clinic-header h1 {
  margin: 4px 0 0;
  font-size: 18px;
}

.clinic-badge {
  font-size: 11px;
  color: #38bdf8;
  text-transform: uppercase;
}

.cta-btn {
  min-height: 44px;
  padding: 10px 16px;
  border-radius: 8px;
  border: 0;
  background: #0284c7;
  color: #ffffff;
  font-weight: 600;
}

.clinic-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.clinic-card {
  padding: 14px;
  border-radius: 10px;
  background: #1e293b;
  border: 1px solid #334155;
}

.clinic-card h3 {
  margin: 0 0 6px;
  font-size: 15px;
}

.clinic-card p {
  margin: 0;
  font-size: 13px;
  color: #cbd5e1;
}

@media (max-width: 768px) {
  .clinic-header {
    flex-direction: column;
    align-items: stretch;
  }

  .clinic-grid {
    grid-template-columns: 1fr;
  }
}`;

const MISSION_003_STARTER_JS = `// Mobile Emergency Diagnostic Probe
// Inspects active stylesheet rules inside the sandbox
function inspectResponsiveStyles() {
  const container = document.querySelector('.clinic-container');
  const button = document.querySelector('.cta-btn');
  return {
    hasContainer: Boolean(container),
    hasButton: Boolean(button),
  };
}
inspectResponsiveStyles();`;

export const CAREER_MISSIONS: CareerMission[] = [
  {
    id: 'mission-001',
    code: 'Mission 001',
    order: 1,
    titlePl: 'Fix the Bug — Formularz logowania FinPay',
    titleEn: 'Fix the Bug — FinPay Login Form',
    subtitlePl: 'Diagnoza i naprawa krytycznego błędu walidacji w JavaScript',
    subtitleEn: 'Diagnose and patch a critical JavaScript login validation defect',
    category: 'bugfix',
    accessTier: 'free',
    requiredRankId: 'intern_developer',
    xpReward: 150,
    estimatedMinutes: 15,
    primaryFile: 'js',
    skills: ['JavaScript Debugging', 'Form Validation', 'DOM Events', 'Error Handling'],
    clientMessage: {
      clientName: 'Marta Wiśniewska',
      clientRole: 'Product Owner',
      companyName: 'FinPay Checkout',
      ticketId: 'FP-104',
      priority: 'P1 Urgent',
      subjectPl: 'PILNE: Kupcy nie mogą zalogować się do panelu płatności!',
      subjectEn: 'URGENT: Merchants cannot sign in to the payment dashboard!',
      messagePl:
        'Cześć! Po porannym wdrożeniu formularz logowania przestał działać. Nawet gdy wpisujemy poprawny e-mail (admin@finpay.io) i silne hasło, strona się przeładowuje albo odrzuca logowanie. Co gorsza, błędny e-mail bez znaku @ jest przepuszczany jako zalogowany! Proszę o szybką poprawkę w pliku app.js.',
      messageEn:
        'Hi! After this morning’s release, the login form stopped working. Even with a valid email (admin@finpay.io) and a strong password, the page either reloads or rejects the login. Worse yet, an invalid email without @ is let through as authenticated! Please patch app.js ASAP.',
    },
    problemDescriptionPl:
      'Funkcja `validateLogin(email, password)` oraz obsługa zdarzenia `handleLoginSubmit(event)` mają odwrócone warunki logiczne i brak wywołania `event.preventDefault()`. Napraw kod tak, aby poprawnie weryfikował e-mail (musi zawierać `@` i mieć min. 5 znaków), długość hasła (min. 8 znaków) oraz aktualizował atrybut `data-status` elementu `#login-status`.',
    problemDescriptionEn:
      'The `validateLogin(email, password)` function and `handleLoginSubmit(event)` listener suffer from inverted boolean conditions and a missing `event.preventDefault()` call. Fix the logic so it validates emails (must include `@` and be at least 5 chars), passwords (at least 8 chars), and updates `data-status` on `#login-status`.',
    acceptanceCriteriaPl: [
      'Dla niepoprawnego e-maila (brak `@` lub `< 5` znaków) `validateLogin` zwraca `{ ok: false, error: "INVALID_EMAIL" }`.',
      'Dla hasła krótszego niż 8 znaków `validateLogin` zwraca `{ ok: false, error: "WEAK_PASSWORD" }`.',
      'Dla poprawnego e-maila i hasła (>= 8 znaków) `validateLogin` zwraca `{ ok: true, status: "authenticated" }`.',
      '`handleLoginSubmit(event)` wywołuje `event.preventDefault()` (gdy `event` istnieje) i ustawia `data-status="authenticated"` lub `data-status="error"` na `#login-status`.',
    ],
    acceptanceCriteriaEn: [
      'For an invalid email (missing `@` or `< 5` chars), `validateLogin` returns `{ ok: false, error: "INVALID_EMAIL" }`.',
      'For a password shorter than 8 characters, `validateLogin` returns `{ ok: false, error: "WEAK_PASSWORD" }`.',
      'For a valid email and password (>= 8 chars), `validateLogin` returns `{ ok: true, status: "authenticated" }`.',
      '`handleLoginSubmit(event)` calls `event.preventDefault()` (when `event` is provided) and sets `data-status="authenticated"` or `data-status="error"` on `#login-status`.',
    ],
    hintsPl: [
      'Krok 1: Sprawdź pierwszy warunek `if` w `validateLogin`. Gdy `!cleanEmail.includes("@") || cleanEmail.length < 5`, funkcja powinna zwrócić `{ ok: false, error: "INVALID_EMAIL" }`.',
      'Krok 2: W drugim warunku sprawdź `if (cleanPassword.length < 8)` i zwróć `{ ok: false, error: "WEAK_PASSWORD" }`. Na końcu funkcji zwróć `{ ok: true, status: "authenticated" }`.',
      'Krok 3: W `handleLoginSubmit(event)` dodaj `if (event && event.preventDefault) event.preventDefault();`, a następnie ustaw `statusBox.setAttribute("data-status", result.ok ? "authenticated" : "error")`.',
    ],
    hintsEn: [
      'Step 1: Check the first `if` in `validateLogin`. When `!cleanEmail.includes("@") || cleanEmail.length < 5`, return `{ ok: false, error: "INVALID_EMAIL" }`.',
      'Step 2: In the second check, use `if (cleanPassword.length < 8)` to return `{ ok: false, error: "WEAK_PASSWORD" }`, and return `{ ok: true, status: "authenticated" }` at the end.',
      'Step 3: Inside `handleLoginSubmit(event)`, call `if (event && event.preventDefault) event.preventDefault();` and update `statusBox.setAttribute("data-status", result.ok ? "authenticated" : "error")`.',
    ],
    codeReview: {
      reviewerName: 'Kamil Zieliński',
      reviewerRole: 'Senior Staff Engineer',
      summaryPl:
        'Poprawka przywróciła deterministyczną walidację po stronie klienta i zablokowała domyślne przeładowanie formularza HTML.',
      summaryEn:
        'Your patch restored deterministic client-side validation and prevented the default HTML form page reload.',
      rootCausePl:
        'Poprzedni deweloper odwrócił operatory porównania (`cleanPassword.length > 8` zamiast `< 8`) i zwrócił sukces wewnątrz bloku błędu e-maila, a w handlerze submit pominął `event.preventDefault()`.',
      rootCauseEn:
        'The previous developer inverted the comparison operators (`cleanPassword.length > 8` instead of `< 8`), returned success inside the invalid email branch, and omitted `event.preventDefault()` in the submit handler.',
      productionTakeawaysPl: [
        'Stosuj wzorzec Early Return (Guard Clauses): najpierw odrzucaj błędne dane wejściowe, a poprawny wynik zwracaj na samym końcu funkcji.',
        'Zawsze zabezpieczaj wywołanie `event?.preventDefault()` w formularzach SPA, aby uniknąć niezamierzonego przeładowania dokumentu.',
        'Używaj atrybutów `data-status` do sterowania stanem wizualnym UI oraz testami automatycznymi E2E.',
      ],
      productionTakeawaysEn: [
        'Use Early Return (Guard Clauses): reject invalid inputs first and return the happy-path result at the end of the function.',
        'Always guard form submit handlers with `event?.preventDefault()` in SPA views to avoid full document reloads.',
        'Use explicit `data-status` attributes to drive both CSS state styling and automated E2E assertions.',
      ],
    },
    exercisePl: {
      id: 'career_mission_001',
      title: 'Mission 001 — Fix the Bug (FinPay Login)',
      instructions: 'Napraw błędy w funkcji validateLogin oraz handleLoginSubmit w pliku app.js.',
      task: 'Popraw walidację e-maila i hasła w `validateLogin(email, password)` oraz obsługę formularza w `handleLoginSubmit(event)`, aby wszystkie 4 testy jednostkowe i DOM przeszły pomyślnie.',
      difficulty: 'beginner',
      examMode: true,
      starterCode: {
        html: MISSION_001_STARTER_HTML,
        css: MISSION_001_STARTER_CSS,
        js: MISSION_001_STARTER_JS,
      },
      solutionCode: {
        html: MISSION_001_STARTER_HTML,
        css: MISSION_001_STARTER_CSS,
        js: MISSION_001_SOLUTION_JS,
      },
      hints: [
        'Gdy e-mail nie zawiera "@" lub jest krótszy niż 5 znaków, zwróć `{ ok: false, error: "INVALID_EMAIL" }`.',
        'Gdy hasło ma mniej niż 8 znaków (`cleanPassword.length < 8`), zwróć `{ ok: false, error: "WEAK_PASSWORD" }`.',
        'W `handleLoginSubmit` wywołaj `event?.preventDefault()` i ustaw `data-status` na `"authenticated"` (gdy `result.ok === true`) lub `"error"`.',
      ],
      rules: [
        {
          id: 'm1-valid-login',
          description: 'Test 1: `validateLogin("admin@finpay.io", "Secret123!")` zwraca `{ ok: true, status: "authenticated" }`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof validateLogin === "function" && (() => { const r = validateLogin("admin@finpay.io", "Secret123!"); return Boolean(r && r.ok === true && r.status === "authenticated"); })()',
        },
        {
          id: 'm1-invalid-email',
          description: 'Test 2: `validateLogin("invalid-email", "Secret123!")` odrzuca błędny adres z kodem `INVALID_EMAIL`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof validateLogin === "function" && (() => { const r = validateLogin("invalid-email", "Secret123!"); return Boolean(r && r.ok === false && r.error === "INVALID_EMAIL"); })()',
        },
        {
          id: 'm1-weak-password',
          description: 'Test 3: `validateLogin("admin@finpay.io", "12345")` odrzuca krótkie hasło (< 8 znaków) z kodem `WEAK_PASSWORD`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof validateLogin === "function" && (() => { const r = validateLogin("admin@finpay.io", "12345"); return Boolean(r && r.ok === false && r.error === "WEAK_PASSWORD"); })()',
        },
        {
          id: 'm1-dom-submit',
          description: 'Test 4: `handleLoginSubmit(event)` wywołuje `preventDefault()` i ustawia `data-status="authenticated"` na `#login-status`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof handleLoginSubmit === "function" && (() => { let prevented = false; document.getElementById("email-input").value = "admin@finpay.io"; document.getElementById("password-input").value = "Secret123!"; handleLoginSubmit({ preventDefault() { prevented = true; } }); const statusEl = document.getElementById("login-status"); return prevented && statusEl && statusEl.getAttribute("data-status") === "authenticated"; })()',
        },
      ],
    },
    exerciseEn: {
      id: 'career_mission_001',
      title: 'Mission 001 — Fix the Bug (FinPay Login)',
      instructions: 'Fix the defects in validateLogin and handleLoginSubmit inside app.js.',
      task: 'Patch email and password validation in `validateLogin(email, password)` and form submission in `handleLoginSubmit(event)` so all 4 automated unit and DOM tests pass.',
      difficulty: 'beginner',
      examMode: true,
      starterCode: {
        html: MISSION_001_STARTER_HTML,
        css: MISSION_001_STARTER_CSS,
        js: MISSION_001_STARTER_JS,
      },
      solutionCode: {
        html: MISSION_001_STARTER_HTML,
        css: MISSION_001_STARTER_CSS,
        js: MISSION_001_SOLUTION_JS,
      },
      hints: [
        'When the email does not include "@" or is shorter than 5 chars, return `{ ok: false, error: "INVALID_EMAIL" }`.',
        'When the password has fewer than 8 chars (`cleanPassword.length < 8`), return `{ ok: false, error: "WEAK_PASSWORD" }`.',
        'In `handleLoginSubmit`, call `event?.preventDefault()` and set `data-status` to `"authenticated"` (when `result.ok === true`) or `"error"`.',
      ],
      rules: [
        {
          id: 'm1-valid-login',
          description: 'Test 1: `validateLogin("admin@finpay.io", "Secret123!")` returns `{ ok: true, status: "authenticated" }`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof validateLogin === "function" && (() => { const r = validateLogin("admin@finpay.io", "Secret123!"); return Boolean(r && r.ok === true && r.status === "authenticated"); })()',
        },
        {
          id: 'm1-invalid-email',
          description: 'Test 2: `validateLogin("invalid-email", "Secret123!")` rejects invalid email with `INVALID_EMAIL`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof validateLogin === "function" && (() => { const r = validateLogin("invalid-email", "Secret123!"); return Boolean(r && r.ok === false && r.error === "INVALID_EMAIL"); })()',
        },
        {
          id: 'm1-weak-password',
          description: 'Test 3: `validateLogin("admin@finpay.io", "12345")` rejects short passwords (< 8 chars) with `WEAK_PASSWORD`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof validateLogin === "function" && (() => { const r = validateLogin("admin@finpay.io", "12345"); return Boolean(r && r.ok === false && r.error === "WEAK_PASSWORD"); })()',
        },
        {
          id: 'm1-dom-submit',
          description: 'Test 4: `handleLoginSubmit(event)` calls `preventDefault()` and sets `data-status="authenticated"` on `#login-status`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof handleLoginSubmit === "function" && (() => { let prevented = false; document.getElementById("email-input").value = "admin@finpay.io"; document.getElementById("password-input").value = "Secret123!"; handleLoginSubmit({ preventDefault() { prevented = true; } }); const statusEl = document.getElementById("login-status"); return prevented && statusEl && statusEl.getAttribute("data-status") === "authenticated"; })()',
        },
      ],
    },
  },

  {
    id: 'mission-002',
    code: 'Mission 002',
    order: 2,
    titlePl: 'Build a Feature — Koszyk zakupowy NordicGear',
    titleEn: 'Build a Feature — NordicGear Shopping Cart',
    subtitlePl: 'Implementacja dodawania produktów i obliczania wartości zamówienia',
    subtitleEn: 'Implement product aggregation and order value calculation',
    category: 'feature',
    accessTier: 'premium',
    requiredRankId: 'junior_developer',
    xpReward: 220,
    estimatedMinutes: 20,
    primaryFile: 'js',
    skills: ['Array Reduce & Map', 'Immutable State', 'E-Commerce Logic', 'DOM Rendering'],
    clientMessage: {
      clientName: 'Tomasz Krawczyk',
      clientRole: 'Head of E-Commerce',
      companyName: 'NordicGear Store',
      ticketId: 'NG-218',
      priority: 'P2 High',
      subjectPl: 'Nowa funkcjonalność: Koszyk zakupowy i podsumowanie zamówienia',
      subjectEn: 'New feature: Shopping cart aggregation and order summary',
      messagePl:
        'Cześć! Przygotowujemy start nowej kolekcji outdoorowej. Potrzebujemy działającej logiki koszyka w pliku app.js: funkcji `addItemToCart(cart, product)`, która zwiększa ilość istniejącego produktu lub dodaje nowy, oraz `calculateOrderSummary(cart)`, która wylicza łączną liczbę sztuk i kwotę zamówienia.',
      messageEn:
        'Hi! We are preparing to launch our new outdoor collection. We need working cart logic in app.js: `addItemToCart(cart, product)` to increment existing items or append new ones, and `calculateOrderSummary(cart)` to compute the total item count and order value.',
    },
    problemDescriptionPl:
      'Zaimplementuj dwie funkcje w `app.js`: `addItemToCart(cart, product)` (niemutujące dodawanie produktu lub zwiększanie `quantity`, gdy `product.id` już istnieje w koszyku) oraz `calculateOrderSummary(cart)` zwracającą obiekt `{ itemCount, subtotal, total }`, a następnie wywołaj `renderCart(initialCart)`.',
    problemDescriptionEn:
      'Implement two functions in `app.js`: `addItemToCart(cart, product)` (immutably adding a product or incrementing `quantity` when `product.id` already exists in the cart) and `calculateOrderSummary(cart)` returning `{ itemCount, subtotal, total }`, then invoke `renderCart(initialCart)`.',
    acceptanceCriteriaPl: [
      '`addItemToCart(cart, product)` dodaje nowy produkt z domyślnym `quantity: 1` (lub `product.quantity`), nie modyfikując oryginalnej tablicy.',
      'Gdy produkt o tym samym `id` już jest w koszyku, `addItemToCart` zwiększa jego `quantity` zamiast tworzyć duplikat.',
      '`calculateOrderSummary(cart)` poprawnie sumuje `itemCount` (łączna liczba sztuk) oraz `subtotal` i `total` (`price * quantity`).',
      'Widok DOM `#cart-count` oraz `#cart-total` wyświetla wyliczone wartości dla `initialCart` (`3 items` oraz `400 PLN`).',
    ],
    acceptanceCriteriaEn: [
      '`addItemToCart(cart, product)` appends a new product with default `quantity: 1` (or `product.quantity`) without mutating the input array.',
      'When a product with the same `id` already exists in the cart, `addItemToCart` increments its `quantity` instead of duplicating the row.',
      '`calculateOrderSummary(cart)` accurately sums `itemCount` (total units) as well as `subtotal` and `total` (`price * quantity`).',
      'The DOM elements `#cart-count` and `#cart-total` display the computed values for `initialCart` (`3 items` and `400 PLN`).',
    ],
    hintsPl: [
      'Krok 1: W `addItemToCart(cart, product)` sprawdź `cart.some(item => item.id === product.id)`. Jeśli istnieje, użyj `cart.map(...)` aby zwiększyć `quantity`. Jeśli nie, zwróć `[...cart, { ...product, quantity: product.quantity || 1 }]`.',
      'Krok 2: W `calculateOrderSummary(cart)` użyj `cart.reduce((sum, item) => sum + item.quantity, 0)` dla `itemCount` oraz `cart.reduce((sum, item) => sum + item.price * item.quantity, 0)` dla `subtotal`.',
      'Krok 3: Zwróć `{ itemCount, subtotal, total: Math.round(subtotal * 100) / 100 }` i upewnij się, że na końcu pliku wywołujesz `renderCart(initialCart)`.',
    ],
    hintsEn: [
      'Step 1: In `addItemToCart(cart, product)`, check `cart.some(item => item.id === product.id)`. If found, use `cart.map(...)` to increment `quantity`. Otherwise return `[...cart, { ...product, quantity: product.quantity || 1 }]`.',
      'Step 2: In `calculateOrderSummary(cart)`, use `cart.reduce((sum, item) => sum + item.quantity, 0)` for `itemCount` and `cart.reduce((sum, item) => sum + item.price * item.quantity, 0)` for `subtotal`.',
      'Step 3: Return `{ itemCount, subtotal, total: Math.round(subtotal * 100) / 100 }` and make sure `renderCart(initialCart)` runs at the bottom of the file.',
    ],
    codeReview: {
      reviewerName: 'Kamil Zieliński',
      reviewerRole: 'Senior Staff Engineer',
      summaryPl:
        'Koszyk agreguje pozycje bez mutowania stanu wejściowego i precyzyjnie przelicza wartość koszyka.',
      summaryEn:
        'The cart aggregates line items immutably and accurately computes order totals.',
      rootCausePl:
        'W aplikacjach e-commerce bezpośrednie mutowanie tablicy koszyka (`cart.push`) prowadzi do trudnych w wykryciu błędów renderowania. Niemutujące operacje `map` oraz `reduce` gwarantują przewidywalny przepływ danych.',
      rootCauseEn:
        'In e-commerce frontends, mutating the cart array in place (`cart.push`) causes stale state bugs. Immutable `map` and `reduce` transformations guarantee predictable state updates.',
      productionTakeawaysPl: [
        'Nigdy nie mutuj tablicy wejściowej w funkcjach domenowych koszyka — zwracaj nową tablicę przez `map` lub operator spread `[...cart, newItem]`.',
        'Zaokrąglaj kwoty pieniężne (`Math.round(val * 100) / 100`), aby uniknąć błędów zmiennoprzecinkowych IEEE 754 (np. `0.1 + 0.2`).',
        'Oddzielaj czystą logikę obliczeniową (`calculateOrderSummary`) od synchronizacji z DOM (`renderCart`).',
      ],
      productionTakeawaysEn: [
        'Never mutate input arrays inside domain cart functions — return a fresh array via `map` or spread `[...cart, newItem]`.',
        'Round currency figures (`Math.round(val * 100) / 100`) to avoid IEEE 754 floating-point drift.',
        'Keep pure calculation functions (`calculateOrderSummary`) decoupled from DOM rendering (`renderCart`).',
      ],
    },
    exercisePl: {
      id: 'career_mission_002',
      title: 'Mission 002 — Build a Feature (NordicGear Cart)',
      instructions: 'Zaimplementuj funkcje addItemToCart oraz calculateOrderSummary w pliku app.js.',
      task: 'Napisz logikę dodawania produktów do koszyka w `addItemToCart(cart, product)` oraz obliczania wartości zamówienia w `calculateOrderSummary(cart)`.',
      difficulty: 'intermediate',
      examMode: true,
      starterCode: {
        html: MISSION_002_STARTER_HTML,
        css: MISSION_002_STARTER_CSS,
        js: MISSION_002_STARTER_JS,
      },
      solutionCode: {
        html: MISSION_002_STARTER_HTML,
        css: MISSION_002_STARTER_CSS,
        js: MISSION_002_SOLUTION_JS,
      },
      hints: [
        'Użyj `cart.some(i => i.id === product.id)`, aby sprawdzić czy produkt już jest w koszyku.',
        'W `calculateOrderSummary` zsumuj `item.quantity` dla `itemCount` oraz `item.price * item.quantity` dla `subtotal` i `total`.',
        'Wywołaj `renderCart(initialCart)` na końcu pliku, aby zaktualizować `#cart-count` i `#cart-total`.',
      ],
      rules: [
        {
          id: 'm2-add-new-item',
          description: 'Test 1: `addItemToCart` dodaje nowy produkt do koszyka bez mutowania oryginalnej tablicy',
          ruleType: 'js_runtime_assert',
          target:
            'typeof addItemToCart === "function" && (() => { const base = [{ id: "a", name: "A", price: 50, quantity: 1 }]; const next = addItemToCart(base, { id: "b", name: "B", price: 30, quantity: 2 }); return Array.isArray(next) && base.length === 1 && next.length === 2 && next[1].id === "b" && next[1].quantity === 2; })()',
        },
        {
          id: 'm2-merge-existing',
          description: 'Test 2: `addItemToCart` zwiększa `quantity`, gdy produkt o tym samym `id` już znajduje się w koszyku',
          ruleType: 'js_runtime_assert',
          target:
            'typeof addItemToCart === "function" && (() => { const base = [{ id: "a", name: "A", price: 50, quantity: 1 }]; const next = addItemToCart(base, { id: "a", name: "A", price: 50, quantity: 3 }); return Array.isArray(next) && next.length === 1 && next[0].quantity === 4 && base[0].quantity === 1; })()',
        },
        {
          id: 'm2-calc-summary',
          description: 'Test 3: `calculateOrderSummary` poprawnie oblicza `itemCount`, `subtotal` oraz `total`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof calculateOrderSummary === "function" && (() => { const res = calculateOrderSummary([{ id: "x", price: 120, quantity: 2 }, { id: "y", price: 60, quantity: 1 }]); return Boolean(res && res.itemCount === 3 && res.subtotal === 300 && res.total === 300); })()',
        },
        {
          id: 'm2-dom-render',
          description: 'Test 4: `renderCart(initialCart)` aktualizuje `#cart-count` ("3 items") oraz `#cart-total` ("400 PLN")',
          ruleType: 'js_runtime_assert',
          target:
            'typeof renderCart === "function" && (() => { renderCart(initialCart); const c = document.getElementById("cart-count")?.textContent || ""; const t = document.getElementById("cart-total")?.textContent || ""; return c.includes("3") && t.includes("400"); })()',
        },
      ],
    },
    exerciseEn: {
      id: 'career_mission_002',
      title: 'Mission 002 — Build a Feature (NordicGear Cart)',
      instructions: 'Implement addItemToCart and calculateOrderSummary in app.js.',
      task: 'Write the shopping cart item aggregation logic in `addItemToCart(cart, product)` and order value calculation in `calculateOrderSummary(cart)`.',
      difficulty: 'intermediate',
      examMode: true,
      starterCode: {
        html: MISSION_002_STARTER_HTML,
        css: MISSION_002_STARTER_CSS,
        js: MISSION_002_STARTER_JS,
      },
      solutionCode: {
        html: MISSION_002_STARTER_HTML,
        css: MISSION_002_STARTER_CSS,
        js: MISSION_002_SOLUTION_JS,
      },
      hints: [
        'Use `cart.some(i => i.id === product.id)` to check if the product is already in the cart.',
        'In `calculateOrderSummary`, sum `item.quantity` for `itemCount` and `item.price * item.quantity` for `subtotal` and `total`.',
        'Call `renderCart(initialCart)` at the end of the file to update `#cart-count` and `#cart-total`.',
      ],
      rules: [
        {
          id: 'm2-add-new-item',
          description: 'Test 1: `addItemToCart` appends a new product without mutating the original array',
          ruleType: 'js_runtime_assert',
          target:
            'typeof addItemToCart === "function" && (() => { const base = [{ id: "a", name: "A", price: 50, quantity: 1 }]; const next = addItemToCart(base, { id: "b", name: "B", price: 30, quantity: 2 }); return Array.isArray(next) && base.length === 1 && next.length === 2 && next[1].id === "b" && next[1].quantity === 2; })()',
        },
        {
          id: 'm2-merge-existing',
          description: 'Test 2: `addItemToCart` increments `quantity` when a product with the same `id` already exists',
          ruleType: 'js_runtime_assert',
          target:
            'typeof addItemToCart === "function" && (() => { const base = [{ id: "a", name: "A", price: 50, quantity: 1 }]; const next = addItemToCart(base, { id: "a", name: "A", price: 50, quantity: 3 }); return Array.isArray(next) && next.length === 1 && next[0].quantity === 4 && base[0].quantity === 1; })()',
        },
        {
          id: 'm2-calc-summary',
          description: 'Test 3: `calculateOrderSummary` accurately computes `itemCount`, `subtotal`, and `total`',
          ruleType: 'js_runtime_assert',
          target:
            'typeof calculateOrderSummary === "function" && (() => { const res = calculateOrderSummary([{ id: "x", price: 120, quantity: 2 }, { id: "y", price: 60, quantity: 1 }]); return Boolean(res && res.itemCount === 3 && res.subtotal === 300 && res.total === 300); })()',
        },
        {
          id: 'm2-dom-render',
          description: 'Test 4: `renderCart(initialCart)` updates `#cart-count` ("3 items") and `#cart-total` ("400 PLN")',
          ruleType: 'js_runtime_assert',
          target:
            'typeof renderCart === "function" && (() => { renderCart(initialCart); const c = document.getElementById("cart-count")?.textContent || ""; const t = document.getElementById("cart-total")?.textContent || ""; return c.includes("3") && t.includes("400"); })()',
        },
      ],
    },
  },

  {
    id: 'mission-003',
    code: 'Mission 003',
    order: 3,
    titlePl: 'Mobile Emergency — Responsywność PulseHealth',
    titleEn: 'Mobile Emergency — PulseHealth Mobile Responsiveness',
    subtitlePl: 'Naprawa układu mobilnego, sztywnej szerokości i obszarów dotyku w HTML/CSS',
    subtitleEn: 'Fix mobile layout overflow, rigid widths, and touch targets in HTML/CSS',
    category: 'responsive',
    accessTier: 'premium',
    requiredRankId: 'junior_developer',
    xpReward: 250,
    estimatedMinutes: 20,
    primaryFile: 'css',
    skills: ['Responsive CSS', 'Media Queries', 'CSS Grid & Flexbox', 'Mobile Touch UX'],
    clientMessage: {
      clientName: 'Karolina Nowak',
      clientRole: 'CTO',
      companyName: 'PulseHealth Clinic',
      ticketId: 'PH-309',
      priority: 'P1 Urgent',
      subjectPl: 'ALARM MOBILNY: Pacjenci na smartfonach nie mogą umówić wizyty!',
      subjectEn: 'MOBILE EMERGENCY: Smartphone patients cannot book appointments!',
      messagePl:
        'Cześć! 78% naszych pacjentów wchodzi ze smartfonów, a strona kliniki rozjeżdża się w poziomie przez sztywne `width: 960px` na `.clinic-container`. Karty specjalizacji są ściśnięte w 3 wąskich kolumnach, a przycisk "Book Visit" jest za niski na ekranach dotykowych. Napraw `styles.css` jak najszybciej!',
      messageEn:
        'Hi! 78% of our patients visit from smartphones, and the clinic page overflows horizontally because `.clinic-container` has a rigid `width: 960px`. The specialty cards are squished into 3 tiny columns, and the "Book Visit" button is too small for touch screens. Please fix `styles.css` urgently!',
    },
    problemDescriptionPl:
      'W pliku `styles.css` zamień sztywną szerokość `.clinic-container` na płynną (`width: 100%` oraz `max-width: 960px`), zwiększ obszar dotyku przycisku `.cta-btn` (`min-height: 44px`), oraz dodaj zapytanie `@media (max-width: 768px)`, w którym `.clinic-grid` przechodzi w jedną kolumnę (`grid-template-columns: 1fr`), a `.clinic-header` układa elementy w kolumnie (`flex-direction: column`).',
    problemDescriptionEn:
      'In `styles.css`, replace the rigid width on `.clinic-container` with a fluid layout (`width: 100%` and `max-width: 960px`), enforce a mobile touch target on `.cta-btn` (`min-height: 44px`), and add an `@media (max-width: 768px)` block that stacks `.clinic-grid` into a single column (`grid-template-columns: 1fr`) and sets `.clinic-header` to `flex-direction: column`.',
    acceptanceCriteriaPl: [
      '`.clinic-container` używa `width: 100%` oraz `max-width: 960px` (brak sztywnego `width: 960px`).',
      'Przycisk `.cta-btn` posiada `min-height: 44px` zgodnie z wytycznymi dostępności mobilnej WCAG / Apple HIG.',
      'Arkusz CSS zawiera regułę `@media (max-width: 768px)`.',
      'Wewnątrz `@media (max-width: 768px)` siatka `.clinic-grid` ustawia `grid-template-columns: 1fr`, a `.clinic-header` ustawia `flex-direction: column`.',
    ],
    acceptanceCriteriaEn: [
      '`.clinic-container` uses `width: 100%` and `max-width: 960px` (no rigid `width: 960px`).',
      'The `.cta-btn` button enforces `min-height: 44px` following mobile touch target accessibility guidelines.',
      'The stylesheet defines an `@media (max-width: 768px)` media query.',
      'Inside `@media (max-width: 768px)`, `.clinic-grid` sets `grid-template-columns: 1fr` and `.clinic-header` sets `flex-direction: column`.',
    ],
    hintsPl: [
      'Krok 1: W klasie `.clinic-container` zamień `width: 960px;` na `width: 100%; max-width: 960px;`.',
      'Krok 2: W klasie `.cta-btn` dodaj właściwość `min-height: 44px;`.',
      'Krok 3: Na końcu `styles.css` dopisz `@media (max-width: 768px) { .clinic-header { flex-direction: column; } .clinic-grid { grid-template-columns: 1fr; } }`.',
    ],
    hintsEn: [
      'Step 1: Inside `.clinic-container`, replace `width: 960px;` with `width: 100%; max-width: 960px;`.',
      'Step 2: Inside `.cta-btn`, add `min-height: 44px;`.',
      'Step 3: At the bottom of `styles.css`, add `@media (max-width: 768px) { .clinic-header { flex-direction: column; } .clinic-grid { grid-template-columns: 1fr; } }`.',
    ],
    codeReview: {
      reviewerName: 'Kamil Zieliński',
      reviewerRole: 'Senior Staff Engineer',
      summaryPl:
        'Strona kliniki skaluje się płynnie na ekranach mobilnych, eliminując poziomy scroll i zapewniając wygodne obszary dotyku.',
      summaryEn:
        'The clinic layout now scales fluidly across mobile viewports, eliminating horizontal overflow and ensuring accessible touch targets.',
      rootCausePl:
        'Sztywne wartości `width` w pikselach wypychają kontener poza ekran smartfona (320px–430px), a brak breakpointu `@media (max-width: 768px)` pozostawiał 3 wąskie kolumny CSS Grid.',
      rootCauseEn:
        'Hardcoded pixel `width` values force containers past smartphone viewports (320px–430px), and the missing `@media (max-width: 768px)` breakpoint left a 3-column CSS Grid cramped on narrow screens.',
      productionTakeawaysPl: [
        'Zawsze łącz `width: 100%` z `max-width` na głównych kontenerach układu zamiast sztywnego `width`.',
        'Każdy interaktywny przycisk na urządzeniach mobilnych powinien mieć obszar dotyku co najmniej `44px × 44px`.',
        'Weryfikuj reguły `@media` poprzez inspekcję obiektowego modelu CSS (`CSSMediaRule` w `document.styleSheets`).',
      ],
      productionTakeawaysEn: [
        'Always pair `width: 100%` with `max-width` on layout containers instead of a fixed pixel `width`.',
        'Ensure interactive controls on touch devices maintain at least a `44px × 44px` hit target.',
        'Verify responsive `@media` breakpoints against the live CSSOM (`CSSMediaRule` in `document.styleSheets`).',
      ],
    },
    exercisePl: {
      id: 'career_mission_003',
      title: 'Mission 003 — Mobile Emergency (PulseHealth CSS)',
      instructions: 'Napraw responsywność w pliku styles.css.',
      task: 'Zmień `.clinic-container` na płynny układ (`width: 100%; max-width: 960px;`), ustaw `min-height: 44px` na `.cta-btn` oraz dodaj `@media (max-width: 768px)` zmieniające `.clinic-grid` na `1fr` i `.clinic-header` na `flex-direction: column`.',
      difficulty: 'intermediate',
      examMode: true,
      starterCode: {
        html: MISSION_003_STARTER_HTML,
        css: MISSION_003_STARTER_CSS,
        js: MISSION_003_STARTER_JS,
      },
      solutionCode: {
        html: MISSION_003_STARTER_HTML,
        css: MISSION_003_SOLUTION_CSS,
        js: MISSION_003_STARTER_JS,
      },
      hints: [
        'W `.clinic-container` użyj `width: 100%;` oraz `max-width: 960px;`.',
        'W `.cta-btn` dodaj `min-height: 44px;`.',
        'Dodaj blok `@media (max-width: 768px)` z `.clinic-grid { grid-template-columns: 1fr; }` oraz `.clinic-header { flex-direction: column; }`.',
      ],
      rules: [
        {
          id: 'm3-fluid-container',
          description: 'Test 1: `.clinic-container` używa płynnej szerokości (`width: 100%` oraz `max-width: 960px`)',
          ruleType: 'css_contains',
          target: 'max-width: 960px',
        },
        {
          id: 'm3-touch-target',
          description: 'Test 2: Przycisk `.cta-btn` posiada mobilny obszar dotyku `min-height: 44px`',
          ruleType: 'css_contains',
          target: 'min-height: 44px',
        },
        {
          id: 'm3-media-grid',
          description: 'Test 3: Zapytanie `@media (max-width: 768px)` ustawia `.clinic-grid` na jedną kolumnę (`grid-template-columns: 1fr`)',
          ruleType: 'css_contains',
          target: 'grid-template-columns: 1fr',
        },
        {
          id: 'm3-media-header',
          description: 'Test 4: Zapytanie `@media (max-width: 768px)` układa `.clinic-header` w kolumnie (`flex-direction: column`)',
          ruleType: 'css_contains',
          target: 'flex-direction: column',
        },
      ],
    },
    exerciseEn: {
      id: 'career_mission_003',
      title: 'Mission 003 — Mobile Emergency (PulseHealth CSS)',
      instructions: 'Fix mobile responsiveness inside styles.css.',
      task: 'Convert `.clinic-container` to a fluid width (`width: 100%; max-width: 960px;`), set `min-height: 44px` on `.cta-btn`, and add an `@media (max-width: 768px)` block setting `.clinic-grid` to `1fr` and `.clinic-header` to `flex-direction: column`.',
      difficulty: 'intermediate',
      examMode: true,
      starterCode: {
        html: MISSION_003_STARTER_HTML,
        css: MISSION_003_STARTER_CSS,
        js: MISSION_003_STARTER_JS,
      },
      solutionCode: {
        html: MISSION_003_STARTER_HTML,
        css: MISSION_003_SOLUTION_CSS,
        js: MISSION_003_STARTER_JS,
      },
      hints: [
        'In `.clinic-container`, use `width: 100%;` and `max-width: 960px;`.',
        'In `.cta-btn`, add `min-height: 44px;`.',
        'Add an `@media (max-width: 768px)` block with `.clinic-grid { grid-template-columns: 1fr; }` and `.clinic-header { flex-direction: column; }`.',
      ],
      rules: [
        {
          id: 'm3-fluid-container',
          description: 'Test 1: `.clinic-container` uses a fluid width (`width: 100%` and `max-width: 960px`)',
          ruleType: 'css_contains',
          target: 'max-width: 960px',
        },
        {
          id: 'm3-touch-target',
          description: 'Test 2: `.cta-btn` enforces a mobile touch target of `min-height: 44px`',
          ruleType: 'css_contains',
          target: 'min-height: 44px',
        },
        {
          id: 'm3-media-grid',
          description: 'Test 3: `@media (max-width: 768px)` stacks `.clinic-grid` into a single column (`grid-template-columns: 1fr`)',
          ruleType: 'css_contains',
          target: 'grid-template-columns: 1fr',
        },
        {
          id: 'm3-media-header',
          description: 'Test 4: `@media (max-width: 768px)` stacks `.clinic-header` vertically (`flex-direction: column`)',
          ruleType: 'css_contains',
          target: 'flex-direction: column',
        },
      ],
    },
  },
];

export function getCareerMissionById(missionId: string): CareerMission | undefined {
  return CAREER_MISSIONS.find((m) => m.id === missionId);
}

export function getCareerMissionExercise(mission: CareerMission, language: AppLanguage = 'pl'): InteractiveExercise {
  return language === 'en' ? mission.exerciseEn : mission.exercisePl;
}
