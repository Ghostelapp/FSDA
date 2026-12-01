import type { LocalizedLessonDetail } from './lessonDetailsEn';
import { buildLocalizedLessonDetail } from './lessonDetailsEnPart1';

export const LESSON_DETAILS_EN_PART4: Record<string, LocalizedLessonDetail> = {
  'fullstack-1': buildLocalizedLessonDetail({
    topic: 'Full Stack Architecture: Monorepo, Shared Types & TanStack Query',
    focus: 'Connect a React frontend to an Express API using shared TypeScript contracts in a monorepo and declarative server-state caching with TanStack Query.',
    objectives: [
      'Understand how a Monorepo shares TypeScript API contracts across frontend and backend',
      'Eliminate manual useEffect + useState fetch boilerplate using TanStack Query caching and deduplication',
      'Build an end-to-end client-server data contract verified at compile time',
    ],
    theorySections: [
      {
        heading: 'Monorepo & Shared TypeScript Contracts',
        body: 'In a Monorepo, `apps/web`, `apps/api`, and `packages/shared` live in one Git repository. Exporting request and response interfaces from `packages/shared` guarantees that renaming a field on the backend immediately flags a TypeScript error in the React frontend before deployment.',
      },
      {
        heading: 'Server State with TanStack Query v5: staleTime vs gcTime & isPending',
        body: 'In **TanStack Query v5** (`@tanstack/react-query@^5`), the loading status flag is `isPending` and the garbage-collection timer is **`gcTime`** (replacing the legacy v4 name `cacheTime`). Understand both timers on one timeline: **`staleTime`** (e.g. `60_000` ms) controls data *freshness* — while fresh, mounting components read straight from cache with zero network requests; once `staleTime` expires, data is marked *stale* and refetches in the background on next mount/focus. **`gcTime`** (default 5 minutes) starts ticking only after the last component using that `queryKey` unmounts (*inactive*), determining how long unused cache data stays in memory before garbage collection.',
      },
    ],
    codeExampleTitle: 'Shared contract connecting API response and frontend fetch',
    codeExampleExplanation: 'Demonstrates a unified TypeScript DTO shared across backend handler and frontend consumer.',
    steps: [
      ['Define a shared contract', 'Declare the exact response interface shared by backend and frontend.'],
      ['Implement the API handler', 'Return strictly typed JSON matching the shared contract.'],
      ['Consume data on the client', 'Fetch, validate, and render the live payload cleanly in the UI.'],
    ],
    hints: [
      'Share the exact TypeScript DTO interface between API producer and frontend consumer.',
      'Handle loading, error, and success states explicitly when fetching remote data.',
      'Ensure your client-server integration actually exchanges and renders real structured data.',
    ],
    mistake: [
      'Duplicating API response interfaces manually in both frontend and backend repositories.',
      'When an API field changes from userName to fullName, duplicated types drift silently and break production UIs with undefined.',
      'Place shared API contracts in a single shared package (or generate them from OpenAPI/Zod) so TypeScript catches mismatches at build time.',
    ],
    independent: [
      'Wire a typed client-server course loader',
      'Implement a shared CourseDto interface, a mock API endpoint handler returning typed JSON, and a client fetcher that handles HTTP errors gracefully.',
      'Both sides satisfy the shared contract and render parsed results cleanly.',
      'Check response.ok before calling response.json() and return typed data.',
    ],
    practical: {
      title: 'Monorepo Full Stack Feed with Shared Types & TanStack Query',
      brief: 'Connect a React dashboard to an Express endpoint via a shared TypeScript package and TanStack Query.',
      steps: [
        'Create a shared types module exporting UserDto and CourseDto.',
        'Return CourseDto[] from GET /api/courses on the Express backend.',
        'Consume the endpoint in React via useQuery with loading and error states.',
      ],
      deliverable: 'End-to-end type-safe React + Express integration with cached server state.',
    },
    quiz: [
      {
        id: 'q-fs1-1',
        question: 'What is the biggest engineering benefit of sharing TypeScript API types between frontend and backend inside a Monorepo?',
        options: [
          'Breaking API contract changes are caught immediately by the TypeScript compiler before code ever reaches production',
          'It eliminates the need for HTTP requests over the network',
          'It automatically creates PostgreSQL indexes',
          'It doubles browser JavaScript frame rates',
        ],
        explanation: 'A single source of truth for DTO types keeps client and server strictly synchronized at compile time.',
      },
      {
        id: 'q-fs1-2',
        question: 'Why do modern React teams favor TanStack Query (React Query) over manual useEffect + fetch calls?',
        options: [
          'It provides automatic caching, request deduplication, background refetching, retries, and clean loading/error state management out of the box',
          'React has removed useEffect from version 19',
          'TanStack Query replaces PostgreSQL on the server',
          'Manual fetch cannot parse JSON responses',
        ],
        explanation: 'Server state has caching, staleness, and race-condition challenges that TanStack Query solves reliably.',
      },
      {
        id: 'q-fs1-3',
        question: 'What is a Monorepo in Full Stack web engineering?',
        options: [
          'A single Git repository housing multiple coordinated apps and shared packages (e.g., frontend, backend, shared types)',
          'A repository limited strictly to one JavaScript file',
          'A database containing only one SQL table',
          'A server with a single CPU core',
        ],
        explanation: 'Monorepos simplify atomic cross-stack changes, shared tooling, and unified type contracts.',
      },
    ],
  }),

  'fullstack-4': buildLocalizedLessonDetail({
    topic: 'HTTP Client, Auth Interceptors & Automatic 401 Token Refresh',
    focus: 'Build a resilient API client that injects credentials, intercepts HTTP 401 responses, queues concurrent requests during token refresh, and retries cleanly.',
    objectives: [
      'Centralize fetch/Axios logic inside a single API client wrapper with credentials: "include"',
      'Handle expired Access Tokens transparently via a 401 response interceptor calling /auth/refresh',
      'Prevent refresh race conditions by queuing parallel failed requests behind a single refresh promise',
    ],
    theorySections: [
      {
        heading: 'Centralized HTTP Client & Credentials Handling',
        body: 'Scattering raw `fetch()` calls with hardcoded headers across 40 React components makes auth changes painful. Wrap HTTP calls in one API client that configures base URLs, sets `credentials: "include"` when cross-origin HttpOnly cookies are required, and normalizes API errors.',
      },
      {
        heading: '401 Retry Queue for Concurrent Requests',
        body: 'When a dashboard fires 4 parallel API calls right after an Access Token expires, all 4 return `401 Unauthorized`. Without a single in-flight refresh lock/queue, the client sends 4 simultaneous `/auth/refresh` requests — breaking Refresh Token Rotation and logging the user out. Share one active refresh Promise so all 4 calls retry seamlessly once refreshed.',
      },
    ],
    codeExampleTitle: 'Fetch wrapper with single-flight 401 refresh lock',
    codeExampleExplanation: 'Deduplicates concurrent /auth/refresh calls using a shared promise and retries failed requests once with the fresh token.',
    steps: [
      ['Create a base API wrapper', 'Configure base URL, JSON headers, and credentials: "include" in one place.'],
      ['Intercept HTTP 401 responses', 'Trigger a single refresh request when an access token expires.'],
      ['Replay queued requests safely', 'Retry waiting requests once after refresh succeeds, or redirect to login if refresh fails.'],
    ],
    hints: [
      'Share a single active refreshPromise so parallel 401 responses trigger only one /auth/refresh call.',
      'Include a retry flag (_retried) to avoid infinite 401 loops if refresh fails.',
    ],
    mistake: [
      'Firing a separate /auth/refresh call for every concurrent 401 response without locking or retrying infinitely on persistent 401s.',
      'Duplicate refresh calls invalidate rotated refresh tokens on the server and force unexpected logouts or infinite network loops.',
      'Guard refresh with a single in-flight promise and allow at most one retry per request.',
    ],
    independent: [
      'Implement a single-flight 401 auto-refresh fetch wrapper',
      'Build an async request helper that runs one shared refreshToken() call when multiple parallel requests receive 401, then retries them cleanly.',
      'Three simultaneous 401 calls invoke refreshToken() exactly once and all three resolve with 200 data.',
      'Store the pending refresh Promise in a module-level variable and clear it in finally().',
    ],
    practical: {
      title: 'Resilient Authenticated API Client with 401 Queue',
      brief: 'Implement a production fetch/Axios interceptor supporting credentials and race-free token refresh.',
      steps: [
        'Wrap fetch with default JSON parsing and credentials: "include".',
        'Intercept 401 responses using a single shared refresh Promise.',
        'Retry pending requests once and fall back to clean logout on refresh failure.',
      ],
      deliverable: 'Race-free authenticated HTTP client module with unit tests.',
    },
    quiz: [
      {
        id: 'q-fs4-1',
        question: 'What is the job of a 401 Response Interceptor in a frontend API client?',
        options: [
          'Automatically call /auth/refresh to obtain a new Access Token and transparently retry the original failed request',
          'Delete all cookies and crash the application immediately',
          'Convert POST requests into GET requests',
          'Retry 404 Not Found routes infinitely',
        ],
        explanation: 'A 401 interceptor keeps users signed in smoothly across short Access Token lifetimes without losing in-flight actions.',
      },
      {
        id: 'q-fs4-2',
        question: 'Why must you queue parallel 401 requests behind a single refresh call instead of calling /auth/refresh for each one?',
        options: [
          'Simultaneous refresh calls trigger race conditions that invalidate rotated Refresh Tokens and prematurely log the user out',
          'Browsers forbid more than one HTTP request per minute',
          'JSON cannot parse parallel responses',
          'Express only handles one GET request per day',
        ],
        explanation: 'Single-flight refresh locking prevents token-rotation races when dashboards load multiple endpoints concurrently.',
      },
      {
        id: 'q-fs4-3',
        question: 'Which fetch() option is required for a browser to send and receive HttpOnly cookies on cross-origin API requests?',
        options: [
          'credentials: "include"',
          'mode: "no-cors"',
          'cache: "force-cache"',
          'keepalive: false',
        ],
        explanation: 'Cross-origin fetch omits cookies by default unless credentials: "include" (and matching server CORS credentials) is set.',
      },
    ],
  }),

  'fullstack-5': buildLocalizedLessonDetail({
    topic: 'Full Stack Forms: Shared Zod Validation Schemas',
    focus: 'Use one shared Zod schema for instant frontend form errors, TypeScript inference via z.infer, and strict backend Express validation.',
    objectives: [
      'Derive TypeScript form and payload types automatically using z.infer<typeof Schema>',
      'Validate payloads safely without throwing unhandled exceptions using schema.safeParse()',
      'Eliminate validation drift by sharing one Zod schema across React and Express',
    ],
    theorySections: [
      {
        heading: 'One Validation Source of Truth with Zod',
        body: 'Maintaining separate regexes and min-length rules in React and Express inevitably drifts out of sync. A single shared Zod schema drives instant inline errors in React forms and enforces the exact same contract on the Express backend.',
      },
      {
        heading: 'z.infer & safeParse in Practice',
        body: 'Instead of hand-writing an interface alongside every schema, extract the static TypeScript type via `type CreateUserInput = z.infer<typeof CreateUserSchema>`. Use `safeParse(input)` to receive a typed `{ success: true, data } | { success: false, error }` discriminated union without try/catch overhead.',
      },
    ],
    codeExampleTitle: 'Shared Zod schema with z.infer and safeParse error mapping',
    codeExampleExplanation: 'Defines field rules once, infers TypeScript types automatically, and returns clean field error maps.',
    steps: [
      ['Define the shared schema', 'Declare field validations, trim rules, and helpful error messages once.'],
      ['Infer the TypeScript type', 'Use z.infer<typeof Schema> instead of duplicating manual interfaces.'],
      ['Validate with safeParse', 'Inspect result.success to access clean typed data or map field errors cleanly.'],
    ],
    hints: [
      'Use z.infer<typeof UserSchema> to derive TypeScript types directly from your Zod schema.',
      'Prefer schema.safeParse(data) to handle validation errors cleanly without throwing exceptions.',
      'Return structured per-field error messages so UI forms can highlight the exact invalid input.',
    ],
    mistake: [
      'Hand-writing separate TypeScript interfaces and separate frontend/backend validation logic for the same form.',
      'Updating a password or username rule in one layer leaves the other layer accepting invalid data or rejecting valid users.',
      'Define one shared Zod schema, infer types with z.infer, and run safeParse on both client and server.',
    ],
    independent: [
      'Create a shared checkout form validator with field-level errors',
      'Implement a reusable validation function mirroring Zod safeParse that checks name, email, and positive quantity and returns a typed discriminated union.',
      'Returns { success: true, data } on valid input and { success: false, fieldErrors } on invalid input.',
      'Collect every failing field into a fieldErrors object so users see all issues at once.',
    ],
    practical: {
      title: 'Shared Zod Form Contract Across React & Express',
      brief: 'Wire one Zod registration schema into both a React form and an Express POST route.',
      steps: [
        'Export RegisterSchema and RegisterInput (via z.infer) from a shared module.',
        'Validate React form submissions with safeParse and display inline field messages.',
        'Reuse the exact same RegisterSchema in Express POST /api/auth/register.',
      ],
      deliverable: 'Zero-drift Full Stack form validation pipeline powered by Zod.',
    },
    quiz: [
      {
        id: 'q-fs5-1',
        question: 'How do you automatically derive a TypeScript type from a Zod schema named UserSchema?',
        options: [
          'type User = z.infer<typeof UserSchema>',
          'type User = UserSchema.toTypeScript()',
          'interface User extends UserSchema {}',
          'const User = typeof UserSchema',
        ],
        explanation: 'z.infer<typeof Schema> extracts the exact output TypeScript type directly from the Zod runtime schema.',
      },
      {
        id: 'q-fs5-2',
        question: 'What is the main advantage of sharing a single Zod schema between your React frontend and Express backend?',
        options: [
          'Validation rules stay 100% consistent across client UX and server security with zero duplicated definitions',
          'It allows React to run SQL queries directly in the browser',
          'It removes the need for HTTPS certificates',
          'It automatically styles HTML inputs with Tailwind',
        ],
        explanation: 'Sharing schemas eliminates drift between frontend form rules and backend API validation.',
      },
      {
        id: 'q-fs5-3',
        question: 'Which Zod method validates untrusted input and returns a { success, data | error } result object instead of throwing an exception?',
        options: [
          'schema.safeParse(input)',
          'schema.tryOnly(input)',
          'schema.checkQuiet(input)',
          'schema.validateAsyncThrow(input)',
        ],
        explanation: 'safeParse returns a discriminated union so you can branch cleanly on result.success.',
      },
    ],
  }),

  'fullstack-2': buildLocalizedLessonDetail({
    topic: 'Mutations (useMutation), Cloud File Uploads & Optimistic UI',
    focus: 'Handle write operations cleanly with useMutation + cache invalidation, upload large files directly to S3/R2 via Presigned URLs, and roll back Optimistic Updates safely.',
    objectives: [
      'Understand why FormData uploads must NEVER manually set a Content-Type: multipart/form-data header',
      'Upload images and videos directly to cloud object storage (S3/R2) via short-lived Presigned URLs',
      'Implement Optimistic UI updates with deterministic rollback if the server mutation fails',
    ],
    theorySections: [
      {
        heading: 'FormData Boundaries & S3/R2 Presigned URLs',
        body: 'When uploading files with `fetch(url, { method: "POST", body: formData })`, let the browser set the `Content-Type` header automatically so it appends the cryptographic `boundary=...` delimiter. For production scale, avoid streaming megabytes through your Node.js server: request a short-lived S3/R2 Presigned URL from your API and upload the file straight from the browser to object storage.',
      },
      {
        heading: 'Optimistic Updates with Rollback',
        body: 'Optimistic UI updates the screen immediately when a user clicks Like or Save — giving 0 ms perceived latency — while the request runs in the background. Always snapshot the previous state so `onError` cleanly restores the exact prior UI if the network fails.',
      },
    ],
    codeExampleTitle: 'Optimistic mutation handler with automatic error rollback',
    codeExampleExplanation: 'Updates UI state immediately, persists asynchronously, and reverts cleanly on failure.',
    steps: [
      ['Snapshot previous state', 'Capture the current data before applying an optimistic UI mutation.'],
      ['Send mutation or presigned upload', 'Let the browser manage FormData boundaries or PUT straight to a presigned cloud URL.'],
      ['Invalidate or rollback', 'Refresh cached queries on success or restore the snapshot on error.'],
    ],
    hints: [
      'Never manually set Content-Type: multipart/form-data when sending FormData — the browser must generate the boundary.',
      'Always snapshot previous state before an optimistic update so errors can roll back cleanly.',
    ],
    mistake: [
      'Manually setting headers: { "Content-Type": "multipart/form-data" } on a FormData request or routing 100 MB uploads through Express RAM.',
      'A manual header omits the boundary string so the backend cannot parse the upload, and proxying huge files saturates Node.js memory.',
      'Omit Content-Type for FormData and use S3/R2 Presigned URLs for scalable direct cloud uploads.',
    ],
    independent: [
      'Implement an optimistic list toggle with rollback',
      'Write a stateful update helper that optimistically toggles a bookmark, runs an async persist callback, and restores the exact prior state if the promise rejects.',
      'UI updates synchronously and cleanly reverts on simulated network failure.',
      'Clone the previous array before updating so rollback never mutates shared references.',
    ],
    practical: {
      title: 'Direct Cloud Avatar Upload & Optimistic Profile Save',
      brief: 'Implement a Presigned URL upload flow and an optimistic React mutation with rollback.',
      steps: [
        'Add an Express route that validates MIME type/size and returns a signed upload URL.',
        'Upload the selected file directly from React without setting manual multipart headers.',
        'Apply an optimistic UI update with rollback and cache invalidation on completion.',
      ],
      deliverable: 'Scalable direct-to-cloud upload and optimistic mutation module.',
    },
    quiz: [
      {
        id: 'q-fs2-1',
        question: 'Why should you NEVER manually set Content-Type: multipart/form-data when sending a FormData object via fetch()?',
        options: [
          'The browser must automatically append the generated boundary parameter; overriding the header omits the boundary and breaks server parsing',
          'fetch() only supports plain text strings',
          'multipart/form-data is deprecated in HTML5',
          'Setting Content-Type encrypts the file with an unknown key',
        ],
        explanation: 'Leaving Content-Type unset lets the browser emit `multipart/form-data; boundary=----...` accurately.',
      },
      {
        id: 'q-fs2-2',
        question: 'Why do production apps upload user images and videos via S3 / Cloudflare R2 Presigned URLs instead of streaming them through Express?',
        options: [
          'The browser uploads directly to scalable object storage without consuming Node.js server RAM, CPU, or bandwidth',
          'Presigned URLs never expire and require zero authentication',
          'Express cannot receive POST requests larger than 1 KB',
          'S3 converts every file into an SQL table automatically',
        ],
        explanation: 'Direct-to-storage uploads offload heavy binary traffic from your application server.',
      },
      {
        id: 'q-fs2-3',
        question: 'What must every well-engineered Optimistic UI update include in case the backend API request fails?',
        options: [
          'A rollback mechanism that restores the snapshotted previous UI state and informs the user clearly',
          'An automatic browser page reload every second',
          'A silent ignore so the UI stays permanently out of sync with the database',
          'Disabling all buttons permanently',
        ],
        explanation: 'Optimistic updates feel instantaneous only when failures roll back deterministically to true server state.',
      },
    ],
  }),

  'fullstack-3': buildLocalizedLessonDetail({
    topic: 'Online Payments (Stripe Checkout & Webhooks) & Transactional Emails',
    focus: 'Design tamper-proof checkout flows: compute prices strictly on the server, confirm fulfillment exclusively via verified Webhooks, and enforce idempotency.',
    objectives: [
      'Prevent price-tampering attacks by accepting only productId/quantity from the client and looking up authoritative prices in the database',
      'Confirm paid orders exclusively through cryptographically signed Stripe Webhooks rather than browser /success redirects',
      'Make webhook fulfillment idempotent so duplicate delivery retries never grant double orders or send duplicate emails',
    ],
    theorySections: [
      {
        heading: 'Server-Authoritative Pricing & Cryptographic Stripe Webhook Verification',
        body: 'Never accept a `price` field from the browser — send only `{ productId, quantity }`, read the authoritative price from PostgreSQL, and create a Stripe Checkout Session. Never unlock paid access on the client `/checkout/success` page either; fulfill orders strictly inside a server-side Stripe Webhook using `express.raw({ type: "application/json" })` and `stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!)` to verify the HMAC-SHA256 `Stripe-Signature` header.',
      },
      {
        heading: 'Production Persistent Idempotency in PostgreSQL vs Sandbox Simulation',
        body: 'Payment gateways retry webhooks on network timeouts (at-least-once delivery). While our interactive browser exercise uses an in-memory `Set` to simulate idempotent decision logic inside the sandbox, in production an in-memory `Set` wipes clean on every server restart or deploy and is not shared across PM2/Kubernetes workers. In production, always persist `event.id` as a `PRIMARY KEY` in a PostgreSQL `webhook_events` table (`INSERT INTO webhook_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING`) inside the same ACID database transaction that marks the order `PAID`.',
      },
    ],
    codeExampleTitle: 'Server-side price lookup and idempotent webhook processor',
    codeExampleExplanation: 'Computes totals from the server catalog and deduplicates processed webhook event IDs cleanly.',
    steps: [
      ['Compute totals server-side', 'Look up authoritative prices from the server catalog by productId only.'],
      ['Verify webhook signatures', 'Validate the cryptographic signature before trusting any payment event payload.'],
      ['Enforce idempotency', 'Track processed event IDs so retried webhooks return 200 without duplicating fulfillment.'],
    ],
    hints: [
      'Never trust a client-supplied price; always look up authoritative pricing from your server catalog.',
      'Confirm order fulfillment via a verified Webhook event, not the client /success URL redirect.',
      'Track processed event IDs so duplicate webhook deliveries are handled idempotently.',
    ],
    mistake: [
      'Accepting totalAmount from req.body or unlocking premium access inside the React /success page.',
      'Attackers can spoof $0.01 totals or visit /success directly without paying, while real users who close the tab early lose paid orders.',
      'Compute totals exclusively from server database prices and fulfill orders inside an idempotent, signature-verified webhook.',
    ],
    independent: [
      'Build an idempotent order checkout and webhook processor',
      'Implement a checkout calculator that ignores untrusted client prices plus a webhook processor that records processed event IDs to prevent double fulfillment.',
      'Ignores spoofed prices, calculates true totals from catalog, and processes each webhook event ID at most once.',
      'Store processed event IDs in a Set and return an alreadyProcessed status on duplicates.',
    ],
    practical: {
      title: 'Tamper-Proof Stripe Checkout & Idempotent Webhook Pipeline',
      brief: 'Implement server-priced checkout creation, signature-verified webhook fulfillment, and receipt email dispatch.',
      steps: [
        'Create POST /api/checkout accepting only productId and resolving price from PostgreSQL.',
        'Verify Stripe-Signature on the raw request body in POST /api/webhooks/stripe.',
        'Record event.id and update the order in one transaction. Retry the same event id through the Stripe Dashboard or stripe events resend. Confirm that a failed update rolls back the event record.',
      ],
      deliverable: 'A test report showing one order transition after repeated delivery of the same event id and rollback after a failed update.',
    },
    quiz: [
      {
        id: 'q-fs3-1',
        question: 'Why must a checkout API accept only productId and quantity from the frontend instead of a client-calculated price?',
        options: [
          'Anyone can tamper with frontend requests in DevTools or curl; authoritative prices must always be looked up on the server database',
          'JavaScript cannot represent decimal numbers accurately in JSON',
          'Stripe rejects requests that contain numeric fields',
          'Browsers automatically double numbers sent in POST bodies',
        ],
        explanation: 'Never trust client-supplied financial amounts — pricing is always a server-side authority.',
      },
      {
        id: 'q-fs3-2',
        question: 'Where should your Full Stack app actually unlock paid course access or mark an order as PAID?',
        options: [
          'Inside a server-side Stripe Webhook endpoint after verifying the cryptographic webhook signature',
          'Inside a React useEffect hook on the /checkout/success page',
          'Inside localStorage immediately when the user clicks Pay',
          'Inside an HTML meta tag',
        ],
        explanation: 'Signed webhooks are reliable server-to-server proof of payment even if the user closes their browser tab.',
      },
      {
        id: 'q-fs3-3',
        question: 'Why must payment webhook handlers be idempotent?',
        options: [
          'Payment gateways retry webhooks on network timeouts; idempotency ensures duplicate deliveries never fulfill an order or send receipt emails twice',
          'Idempotency disables HTTPS encryption for faster responses',
          'Webhooks are only delivered once per calendar year',
          'Idempotency allows clients to bypass signature checks',
        ],
        explanation: 'Recording processed event IDs guarantees at-most-once side effects under at-least-once webhook delivery.',
      },
    ],
  }),

  'test-1': buildLocalizedLessonDetail({
    topic: 'The Testing Pyramid, Vitest & Unit Testing Pure Logic',
    focus: 'Write fast, deterministic unit tests following the Arrange-Act-Assert (AAA) pattern to lock down pure business logic against regressions.',
    objectives: [
      'Understand the Testing Pyramid: broad fast Unit tests, focused Integration tests, targeted E2E tests',
      'Write pure, deterministic functions free of hidden global state so they are effortless to test',
      'Structure readable tests using the Arrange, Act, Assert (AAA) pattern',
    ],
    theorySections: [
      {
        heading: 'The Testing Pyramid & Pure Functions',
        body: 'Unit tests sit at the base of the Testing Pyramid because they run in milliseconds, cost almost nothing to maintain, and pinpoint exact bugs immediately. Keeping pricing, discounts, validation, and state transitions in pure functions (same inputs always return the same output with zero side effects) makes unit testing effortless.',
      },
      {
        heading: 'Arrange, Act, Assert (AAA)',
        body: 'Every clear unit test follows three distinct phases: **Arrange** (prepare inputs and fixtures), **Act** (call the target function once), and **Assert** (verify the exact returned value or thrown error, including edge cases like 0, negative numbers, and empty lists).',
      },
    ],
    codeExampleTitle: 'Pure discount calculator with AAA unit test assertions',
    codeExampleExplanation: 'Separates business math cleanly and verifies both normal and boundary cases.',
    steps: [
      ['Keep logic pure', 'Ensure calculations rely only on explicit parameters without hidden globals.'],
      ['Cover happy path and edge cases', 'Test standard values alongside 0, negative, or boundary inputs.'],
      ['Structure with AAA', 'Arrange inputs, Act by invoking the function, and Assert exact expected outputs.'],
    ],
    hints: [
      'Pure functions produce deterministic outputs for identical inputs with zero side effects.',
      'Follow Arrange -> Act -> Assert to keep every test case clear and self-documenting.',
      'Always test boundary cases such as empty arrays, zero values, and invalid inputs.',
    ],
    mistake: [
      'Writing tests that only check the happy path or depend on live clocks, Math.random(), or external APIs.',
      'Flaky non-deterministic tests erode team trust, while missing boundary tests let edge-case bugs slip into production.',
      'Isolate pure logic, inject time/random dependencies as parameters, and assert both normal and boundary edge cases.',
    ],
    independent: [
      'Write a pure cart total calculator with edge-case guards',
      'Implement calculateCartTotal(items, discountPct) that rejects negative prices/quantities, clamps discounts to 0–100%, and rounds to 2 decimals.',
      'Passes happy-path, 0-item, full-discount, and invalid-input assertions deterministically.',
      'Use Math.round(value * 100) / 100 to prevent floating-point precision artifacts.',
    ],
    practical: {
      title: 'Vitest / node:test Pure Business Logic Suite',
      brief: 'Extract pricing and permission rules into a pure module and cover them with AAA unit tests.',
      steps: [
        'Extract pricing and coupon math into a pure utils module.',
        'Write AAA unit tests for normal totals, boundary discounts, and invalid inputs.',
        'Run the test suite automatically and verify 100% pass rate.',
      ],
      deliverable: 'Fast, deterministic unit test suite guarding core business calculations.',
    },
    quiz: [
      {
        id: 'q-tst1-1',
        question: 'Why do Unit Tests form the widest base of the Testing Pyramid?',
        options: [
          'They execute in milliseconds, are cheap to run on every save, and pinpoint the exact failing function immediately',
          'They replace the need for TypeScript compilers',
          'They test CSS animations inside real iPhones automatically',
          'They require a live production database to run',
        ],
        explanation: 'Fast, isolated unit tests give the quickest feedback loop during active development.',
      },
      {
        id: 'q-tst1-2',
        question: 'What defines a Pure Function that is ideal for unit testing?',
        options: [
          'Given the same inputs it always returns the exact same output and produces no external side effects',
          'It contains at least one fetch() call and one database write',
          'It uses global mutable variables for speed',
          'It has zero parameters and returns undefined',
        ],
        explanation: 'Deterministic, side-effect-free pure functions require zero mocks and never flake.',
      },
      {
        id: 'q-tst1-3',
        question: 'What does the AAA pattern stand for when structuring unit tests?',
        options: [
          'Arrange, Act, Assert',
          'Async, Await, Abort',
          'API, Auth, Audit',
          'Array, Argument, Alias',
        ],
        explanation: 'Arrange sets up test data, Act invokes the behavior under test, and Assert checks the outcome.',
      },
    ],
  }),

  'test-2': buildLocalizedLessonDetail({
    topic: 'Testing React Components (RTL) & Dependency Mocking',
    focus: 'Test React UIs from the user’s perspective using accessible getByRole queries, queryBy absence checks, and deterministic fetch mocks.',
    objectives: [
      'Query elements the way real users and assistive technology find them (getByRole, getByLabelText)',
      'Choose accurately between getBy (must exist), queryBy (assert absence), and findBy (async appearance)',
      'Mock network fetch dependencies so component tests remain blazing fast and deterministic',
    ],
    theorySections: [
      {
        heading: 'Accessible Queries Over Fragile CSS Selectors',
        body: 'React Testing Library discourages querying by `.btn-primary` class names or internal component state because refactors break those tests even when the app still works. Querying with `getByRole("button", { name: /save/i })` verifies both functional behavior and WCAG accessibility at the same time.',
      },
      {
        heading: 'getBy vs queryBy vs findBy & Network Mocking',
        body: 'Use `getBy*` when an element must be rendered right now, `queryBy*` when asserting an element does NOT exist (`expect(screen.queryByText("Error")).toBeNull()`), and `await findBy*` when waiting for async data after mocking `fetch` so tests never hit live external servers.',
      },
    ],
    codeExampleTitle: 'Accessible React component test with mocked fetch response',
    codeExampleExplanation: 'Simulates user interaction via accessible roles and verifies state updates without real network I/O.',
    steps: [
      ['Render with accessible markup', 'Ensure buttons, inputs, and alerts have proper roles and labels.'],
      ['Mock external fetch calls', 'Return deterministic JSON fixtures for success and error scenarios.'],
      ['Assert visible user outcomes', 'Check rendered text with getByRole, queryByText, and findByText.'],
    ],
    hints: [
      'Use queryBy* (which returns null instead of throwing) when verifying an element is NOT in the DOM.',
      'Prefer getByRole over fragile CSS class selectors to verify both UX and accessibility.',
      'Mock fetch() in component tests so results never depend on external servers or Wi-Fi.',
    ],
    mistake: [
      'Testing internal React state variables or brittle Tailwind class names instead of visible user behavior.',
      'Implementation-detail tests break on harmless styling refactors while missing real broken button labels or missing error states.',
      'Interact via userEvent and assert accessible DOM output with getByRole / queryByText / findByText.',
    ],
    independent: [
      'Build an accessible SearchBox component and test its empty/error states',
      'Create a React component with labeled input, submit button, loading state, and clearable error alert ready for getByRole testing.',
      'Exposes semantic role="alert" on error, proper <label> association, and deterministic rendering.',
      'Pair every <input> with a <label htmlFor> and render errors inside role="alert".',
    ],
    practical: {
      title: 'React Testing Library Component Test Suite',
      brief: 'Write accessible RTL tests covering form submission, validation error disappearance, and mocked async data.',
      steps: [
        'Query form controls strictly with getByLabelText and getByRole.',
        'Assert validation errors appear and then disappear using queryByRole("alert").',
        'Mock fetch to test both loaded data (findByText) and network error fallback.',
      ],
      deliverable: 'Refactor-resilient React component test suite.',
    },
    quiz: [
      {
        id: 'q-tst2-1',
        question: 'Which React Testing Library query variant should you use to assert that an error banner is NOT currently in the DOM?',
        options: [
          'screen.queryByText(...) (returns null instead of throwing when absent)',
          'screen.getByText(...) (throws immediately when absent)',
          'screen.mustByText(...)',
          'document.querySelectorAll.throw()',
        ],
        explanation: 'queryBy* returns null on missing elements, making expect(screen.queryBy...()).not.toBeInTheDocument() work cleanly.',
      },
      {
        id: 'q-tst2-2',
        question: 'Why does React Testing Library recommend screen.getByRole("button", { name: "Submit" }) over querying by CSS class?',
        options: [
          'It tests the interface the way real users and screen readers experience it and survives CSS styling refactors',
          'CSS selectors do not work in JSDOM',
          'getByRole automatically fixes broken SQL queries',
          'CSS classes cannot be placed on buttons in React',
        ],
        explanation: 'Role-based queries simultaneously enforce semantic accessibility and prevent brittle test failures.',
      },
      {
        id: 'q-tst2-3',
        question: 'Why should you mock fetch() / API calls inside component unit tests?',
        options: [
          'Tests stay fast, offline-capable, and 100% deterministic across success, loading, and server-error states',
          'React components cannot call fetch() in browsers',
          'Mocking automatically deploys the backend to production',
          'Unmocked fetch calls delete local files',
        ],
        explanation: 'Mocking network boundaries lets you reliably simulate HTTP 500s, timeouts, and exact payloads in milliseconds.',
      },
    ],
  }),

  'test-4': buildLocalizedLessonDetail({
    topic: 'Integration Testing REST APIs & Databases with Supertest',
    focus: 'Verify full Express request pipelines — routing, auth middleware, Zod validation, and JSON responses — against an isolated test database using Supertest.',
    objectives: [
      'Separate Express app creation (app.ts) from app.listen() (server.ts) so Supertest can test routes cleanly without port conflicts',
      'Verify full middleware pipelines (routing, auth, Zod validation, controller, status codes) in one integration test',
      'Isolate tests with a dedicated test database so test cleanup never touches development or production data',
    ],
    theorySections: [
      {
        heading: 'Separating app.ts from server.ts for Supertest',
        body: 'If your main file immediately calls `app.listen(3000)`, importing it inside a test suite causes `EADDRINUSE` port collisions and hanging processes. Export the configured Express `app` from `app.ts` and bind the TCP port exclusively inside `server.ts`, allowing Supertest to invoke `request(app).post("/api/...")` in-process cleanly.',
      },
      {
        heading: 'Test Database Isolation',
        body: 'Integration tests verify real HTTP middleware, Zod schemas, auth guards, and database constraints working together. Always point `NODE_ENV=test` to a dedicated test database (or rolled-back transaction) and seed fresh test fixtures via factories before each test.',
      },
    ],
    codeExampleTitle: 'Decoupled Express app export for Supertest integration tests',
    codeExampleExplanation: 'Exports app separately from server startup so API integration suites run cleanly without binding static ports.',
    steps: [
      ['Export app without listen()', 'Keep route and middleware registration in app.ts and port binding in server.ts.'],
      ['Test full HTTP contracts', 'Assert status codes, headers, Zod 400 errors, auth 401s, and JSON payloads.'],
      ['Isolate test state', 'Use a dedicated test database and clean fixtures between test runs.'],
    ],
    hints: [
      'Separate app.ts (exporting Express app) from server.ts (calling app.listen) so Supertest runs without port conflicts.',
      'Always point integration tests at an isolated test database — never your production or main dev database.',
    ],
    mistake: [
      'Calling app.listen(3000) directly inside the exported app module or running integration tests against a shared production database.',
      'Port collisions break parallel test runs, and test teardown scripts pointed at the wrong DATABASE_URL can wipe real user data.',
      'Separate app.ts from server.ts and verify DATABASE_URL targets an isolated test database before truncating tables.',
    ],
    independent: [
      'Design a testable API router and mock integration harness',
      'Build a decoupled route handler (separate from server listening) plus an integration runner that verifies 401 unauthenticated, 400 invalid payload, and 201 created flows.',
      'All three status code paths are tested end-to-end without opening a real TCP socket.',
      'Pass mock req/res objects or invoke the decoupled handler directly across all three scenarios.',
    ],
    practical: {
      title: 'Supertest REST API Integration Suite',
      brief: 'Refactor an Express backend into app.ts/server.ts and write Supertest integration tests.',
      steps: [
        'Split Express setup into app.ts and port listener into server.ts.',
        'Configure an isolated TEST_DATABASE_URL with clean per-test factory seeding.',
        'Write Supertest specs verifying 201 creation, 400 Zod validation, and 401/403 auth rules.',
      ],
      deliverable: 'Full-pipeline REST API integration test suite.',
    },
    quiz: [
      {
        id: 'q-test4-1',
        question: 'Why should you separate Express app definition (app.ts) from app.listen() (server.ts) when writing Supertest API tests?',
        options: [
          'Supertest can import app directly and test routes in-memory without port-already-in-use errors or lingering server processes',
          'Express refuses to register POST routes if app.listen is in the same file',
          'Supertest only works with Python servers unless split',
          'Node.js requires every file to be shorter than 10 lines',
        ],
        explanation: 'Decoupling app construction from socket binding makes API tests fast, isolated, and parallel-safe.',
      },
      {
        id: 'q-test4-2',
        question: 'What does an API integration test verify that isolated pure unit tests alone cannot catch?',
        options: [
          'That Express routing, auth middleware, Zod validation, controllers, status codes, and JSON serialization all wire together accurately',
          'That your laptop battery is charged',
          'That Google Fonts loaded in Safari',
          'That Git commit messages follow Conventional Commits',
        ],
        explanation: 'Integration tests catch real wiring bugs across middleware order, status codes, and serialization boundaries.',
      },
      {
        id: 'q-test4-3',
        question: 'Why is an isolated test database mandatory for database-backed integration tests?',
        options: [
          'Prevents test resets and fixtures from corrupting or wiping real production or development user data',
          'Production databases cannot execute SELECT queries',
          'Test databases do not support SQL tables',
          'Supertest automatically deletes PostgreSQL on startup',
        ],
        explanation: 'Dedicated test databases allow aggressive reset/seeding safely on every test run.',
      },
    ],
  }),

  'test-3': buildLocalizedLessonDetail({
    topic: 'End-to-End (E2E) Browser Testing with Playwright & CI Quality Gates',
    focus: 'Automate critical full-stack user journeys in real browsers with Playwright auto-waiting locators, web-first assertions, and CI Quality Gates.',
    objectives: [
      'Write flake-free Playwright tests using auto-waiting locators instead of arbitrary sleep/waitForTimeout calls',
      'Use web-first assertions like await expect(locator).toBeVisible() that retry automatically until ready',
      'Configure CI/CD Quality Gates that block broken Pull Requests from merging or deploying',
    ],
    theorySections: [
      {
        heading: 'Flake-Free Playwright Tests with Auto-Waiting',
        body: 'Hardcoded sleeps like `await page.waitForTimeout(3000)` make E2E suites slow on fast machines and flaky on busy CI runners. Playwright locators (`page.getByRole("button", { name: "Sign in" })`) and web-first assertions (`await expect(page.getByText("Welcome")).toBeVisible()`) automatically wait and retry until the UI settles.',
      },
      {
        heading: 'CI/CD Quality Gates',
        body: 'Tests only protect production when they run automatically on every Pull Request. A CI Quality Gate runs TypeScript typecheck, ESLint, Unit/Integration tests, and critical Playwright E2E flows — blocking merge or deploy whenever any check fails.',
      },
    ],
    codeExampleTitle: 'Playwright web-first E2E journey with zero hardcoded sleeps',
    codeExampleExplanation: 'Uses accessible locators and auto-retrying expect().toBeVisible() assertions for deterministic browser verification.',
    steps: [
      ['Target elements by role/label', 'Use page.getByRole and page.getByLabel instead of brittle XPath or CSS chains.'],
      ['Avoid waitForTimeout sleeps', 'Rely on Playwright auto-waiting and web-first expect assertions.'],
      ['Enforce in CI pipelines', 'Run typecheck, lint, unit, and E2E tests as mandatory Pull Request Quality Gates.'],
    ],
    hints: [
      'Never use arbitrary waitForTimeout() sleeps — prefer Playwright auto-waiting locators.',
      'Use web-first assertions like await expect(page.getByText(...)).toBeVisible() for async UI updates.',
      'Run automated tests as CI Quality Gates before merging PRs or deploying to production.',
    ],
    mistake: [
      'Sprinkling page.waitForTimeout(5000) everywhere or testing dozens of minor UI tweaks in slow E2E tests.',
      'Hardcoded delays cause random CI flakes and 20-minute build times while duplicating fast unit tests.',
      'Focus Playwright E2E tests on critical revenue/auth journeys using web-first assertions and run them in CI.',
    ],
    independent: [
      'Design an E2E critical-path test specification and CI gate',
      'Write a clean Playwright-style test specification for login -> create item -> reload persistence with zero hardcoded sleeps.',
      'Covers the complete user journey using accessible locators and web-first assertions.',
      'Verify persistence after page.reload() using await expect(locator).toBeVisible().',
    ],
    practical: {
      title: 'Playwright Critical-Path E2E & GitHub Actions Quality Gate',
      brief: 'Automate a real login/checkout flow in Playwright and wire it into a CI Quality Gate.',
      steps: [
        'Write a Playwright test navigating via getByRole and asserting with toBeVisible().',
        'Attach zero console-error / pageerror listeners to catch silent runtime crashes.',
        'Configure a CI workflow step that blocks merge if lint, unit, or Playwright tests fail.',
      ],
      deliverable: 'Flake-free Playwright E2E spec enforced by automated CI checks.',
    },
    quiz: [
      {
        id: 'q-tst3-1',
        question: 'Why should you avoid await page.waitForTimeout(3000) in Playwright E2E tests?',
        options: [
          'Hardcoded sleeps waste CI time and still flake under slow load; Playwright auto-waiting locators and web-first assertions wait only as long as needed',
          'Playwright throws a compile error whenever numbers are passed to functions',
          'waitForTimeout closes the browser window immediately',
          'Browsers cannot execute timers in headless mode',
        ],
        explanation: 'Playwright’s built-in actionability checks and retrying assertions eliminate timing guesswork.',
      },
      {
        id: 'q-tst3-2',
        question: 'Which Playwright assertion is a "web-first assertion" that automatically retries until an element becomes visible?',
        options: [
          'await expect(page.getByText("Order confirmed")).toBeVisible()',
          'expect(await page.isVisible("text=Order confirmed")).toBe(true)',
          'assert(document.body.innerHTML.includes("Order confirmed"))',
          'console.log("Order confirmed")',
        ],
        explanation: 'Passing a Locator directly to await expect(locator).toBeVisible() enables automatic retrying until timeout.',
      },
      {
        id: 'q-tst3-3',
        question: 'What is the role of CI/CD Quality Gates in professional software engineering?',
        options: [
          'Automatically run linting, typechecks, and tests on every Pull Request to block broken code from merging or deploying',
          'Manually review CSS colors once per quarter',
          'Bypass automated tests whenever a deadline is close',
          'Restart users’ browsers during deployments',
        ],
        explanation: 'Automated CI gates enforce baseline engineering quality consistently across the entire team.',
      },
    ],
  }),

  'devops-1': buildLocalizedLessonDetail({
    topic: 'Docker Containerization, Multi-Stage Builds & CI/CD Pipelines',
    focus: 'Package Full Stack apps reproducibly with slim Multi-Stage Dockerfiles, orchestrate local stacks with Docker Compose, and automate CI/CD in GitHub Actions.',
    objectives: [
      'Distinguish clearly between a Docker Image (immutable blueprint) and a running Container (live instance)',
      'Shrink production Docker images by up to 90% using Multi-Stage Builds and .dockerignore',
      'Orchestrate multi-service local stacks (App + PostgreSQL + Redis) cleanly via docker-compose.yml',
    ],
    theorySections: [
      {
        heading: 'Images, Containers & Multi-Stage Dockerfiles',
        body: 'A **Docker Image** is a read-only packaged template containing your OS runtime, dependencies, and compiled code; a **Container** is a live running instance of that image. In a **Multi-Stage Dockerfile**, Stage 1 (`builder`) installs devDependencies and compiles TypeScript/Vite, while Stage 2 (`runner`) copies only the compiled `dist/` and production dependencies onto a slim Alpine image — slashing image size and attack surface.',
      },
      {
        heading: 'Docker Compose & GitHub Actions CI/CD',
        body: '`docker-compose.yml` spins up your Node API, PostgreSQL database, and Redis cache together with one command (`docker compose up`). Pairing Docker with GitHub Actions runs tests, builds images, and deploys reproducibly on every merge to `main`.',
      },
    ],
    codeExampleTitle: 'Slim Multi-Stage Dockerfile for a Node.js + TypeScript service',
    codeExampleExplanation: 'Compiles TypeScript in the builder stage and copies only minimal runtime artifacts into the final non-root stage.',
    steps: [
      ['Create a builder stage', 'Install dependencies and run npm run build in the first FROM ... AS builder stage.'],
      ['Create a slim production stage', 'Start from node:20-alpine and COPY only compiled output plus prod dependencies.'],
      ['Compose services cleanly', 'Wire app, PostgreSQL, and healthchecks inside docker-compose.yml.'],
    ],
    hints: [
      'Use two FROM stages (builder -> production runner) to keep dev tools and source files out of production images.',
      'Add node_modules, .git, and .env to .dockerignore for fast, secure builds.',
      'Use docker-compose.yml to coordinate multi-container local stacks like API + PostgreSQL + Redis.',
    ],
    mistake: [
      'Shipping a single-stage Dockerfile with full devDependencies, .env secrets, and root privileges.',
      'Bloated 1.5 GB images slow deployments, leak build secrets, and expand container attack surface.',
      'Adopt Multi-Stage Builds, add a strict .dockerignore, and run the final container as a non-root USER node.',
    ],
    independent: [
      'Author a hardened Multi-Stage Dockerfile and .dockerignore',
      'Write a two-stage Dockerfile that caches npm ci layers before copying src, compiles the build, and runs as non-root user.',
      'Produces a minimal, layer-cached production container spec with zero secret leakage.',
      'Copy package*.json and run npm ci BEFORE COPY . . to preserve Docker layer caching.',
    ],
    practical: {
      title: 'Containerized Full Stack App with Compose & CI Workflow',
      brief: 'Containerize an Express + React app with a Multi-Stage Dockerfile and Docker Compose.',
      steps: [
        'Write a Multi-Stage Dockerfile (builder + slim runtime stage with USER node).',
        'Create docker-compose.yml linking the app container with PostgreSQL and a named volume.',
        'Add a GitHub Actions workflow running tests and verifying docker build on push.',
      ],
      deliverable: 'Reproducible Docker setup and automated CI pipeline.',
    },
    quiz: [
      {
        id: 'q-dop1-1',
        question: 'What is the primary benefit of a Multi-Stage Dockerfile for TypeScript/React applications?',
        options: [
          'It leaves build tools and devDependencies behind in the builder stage, shrinking the final production image by up to 90% and reducing attack surface',
          'It allows a single container to run Windows and macOS simultaneously',
          'It automatically creates DNS records for your domain',
          'It removes the need for package.json',
        ],
        explanation: 'Multi-stage builds keep production images lean, fast to pull, and stripped of unnecessary build tooling.',
      },
      {
        id: 'q-dop1-2',
        question: 'How does a Docker Image differ from a Docker Container?',
        options: [
          'An Image is an immutable blueprint/template, while a Container is a live running instance created from that image',
          'A Container is saved on GitHub while an Image only runs in RAM',
          'Images are only for databases and Containers are only for CSS',
          'They are identical concepts with different names',
        ],
        explanation: 'Just like a class vs an object instance, one Docker Image can launch many isolated Containers.',
      },
      {
        id: 'q-dop1-3',
        question: 'What problem does docker-compose.yml solve during Full Stack development?',
        options: [
          'Defines and launches multiple interconnected services (API, PostgreSQL, Redis, networks, volumes) reproducibly with one command',
          'Replaces Git version control for source code',
          'Compiles TypeScript into native Android APK binaries',
          'Automatically negotiates domain pricing',
        ],
        explanation: 'Docker Compose orchestrates multi-container stacks consistently across every developer machine.',
      },
    ],
  }),

  'devops-2': buildLocalizedLessonDetail({
    topic: 'Linux VPS, Nginx Reverse Proxy, DNS & Free HTTPS (Certbot)',
    focus: 'Expose Node.js securely on ports 80/443 via Nginx Reverse Proxy, configure DNS A/CNAME records, enable Let’s Encrypt SSL, and set Express trust proxy.',
    objectives: [
      'Understand how Nginx Reverse Proxy terminates HTTPS on port 443 and forwards traffic to localhost:3000',
      'Configure Express app.set("trust proxy", 1) so rate limiters see real visitor IPs instead of Nginx 127.0.0.1',
      'Distinguish DNS A records (domain -> IPv4) from CNAME records (domain -> domain alias)',
    ],
    theorySections: [
      {
        heading: 'Nginx Reverse Proxy & Express trust proxy',
        body: 'In production, Node.js listens internally on `127.0.0.1:3000` while Nginx faces the public internet on ports `80` and `443`, handling TLS/SSL encryption (via free Let’s Encrypt Certbot), gzip/brotli compression, and static caching. Always pass `X-Forwarded-For` from Nginx and configure `app.set("trust proxy", 1)` in Express — otherwise `req.ip` appears as `127.0.0.1` for every user and one abuser locks out your entire site via rate limiting!',
      },
      {
        heading: 'DNS Records (A vs CNAME) & Free HTTPS',
        body: 'An **A record** maps a domain (`example.com`) straight to a server’s IPv4 address (`203.0.113.10`). A **CNAME record** aliases one hostname (`www.example.com`) to another hostname (`example.com`). Once DNS resolves, `certbot --nginx` issues and auto-renews free HTTPS certificates.',
      },
    ],
    codeExampleTitle: 'Nginx Reverse Proxy server block with proxy headers',
    codeExampleExplanation: 'Forwards HTTPS traffic to the internal Node.js app while preserving Host and X-Forwarded-For client headers.',
    steps: [
      ['Configure DNS records', 'Point the root domain A record to your VPS IPv4 address and www via CNAME.'],
      ['Set up Nginx proxy_pass', 'Proxy port 443 traffic to http://127.0.0.1:3000 with X-Forwarded-For and X-Forwarded-Proto.'],
      ['Enable trust proxy & SSL', 'Set app.set("trust proxy", 1) in Express and provision auto-renewing Certbot TLS.'],
    ],
    hints: [
      'Configure app.set("trust proxy", 1) in Express behind Nginx so rate limiters read real client IPs.',
      'Nginx terminates HTTPS on port 443 and forwards requests internally via proxy_pass to localhost:3000.',
      'Use an A record to map a domain to an IPv4 address, and CNAME to alias one domain to another.',
    ],
    mistake: [
      'Running Express behind Nginx without app.set("trust proxy", 1) or exposing port 3000 directly to the public internet.',
      'Without trust proxy, express-rate-limit treats every visitor as 127.0.0.1 and blocks all users at once.',
      'Bind Node.js to 127.0.0.1, proxy through Nginx with X-Forwarded-* headers, and enable app.set("trust proxy", 1).',
    ],
    independent: [
      'Write a production Nginx Reverse Proxy config with WebSocket & proxy headers',
      'Draft an Nginx server block proxying api.example.com to 127.0.0.1:3000 with Host, X-Real-IP, X-Forwarded-For, and X-Forwarded-Proto headers.',
      'Includes TLS readiness, proxy_pass, and proper forwarding headers for Express trust proxy.',
      'Include proxy_http_version 1.1 and Upgrade headers if supporting WebSockets.',
    ],
    practical: {
      title: 'VPS Deployment with Nginx Reverse Proxy & Certbot HTTPS',
      brief: 'Configure DNS, Nginx Reverse Proxy, Express trust proxy, and Let’s Encrypt SSL.',
      steps: [
        'Configure DNS A record for root domain and CNAME for www.',
        'Write the Nginx server block forwarding traffic to 127.0.0.1:3000 with X-Forwarded-* headers.',
        'Enable app.set("trust proxy", 1) in Express and run certbot --nginx for HTTPS.',
      ],
      deliverable: 'HTTPS-hardened Nginx + Express production routing configuration.',
    },
    quiz: [
      {
        id: 'q-dop2-1',
        question: 'What happens if you run Express with express-rate-limit behind an Nginx Reverse Proxy WITHOUT setting app.set("trust proxy", 1)?',
        options: [
          'Express sees every visitor’s IP as Nginx’s localhost (127.0.0.1), causing one rate-limited user to block the entire website for everyone',
          'Nginx refuses to start on port 80',
          'Express automatically disables HTTPS',
          'PostgreSQL stops accepting SQL queries',
        ],
        explanation: 'trust proxy instructs Express to read the real client IP from Nginx’s X-Forwarded-For header.',
      },
      {
        id: 'q-dop2-2',
        question: 'What is the main role of Nginx acting as a Reverse Proxy in front of a Node.js app?',
        options: [
          'Accepts public HTTP/HTTPS traffic on ports 80/443, handles TLS certificates and compression, and forwards requests safely to Node.js on localhost:3000',
          'Compiles React JSX into TypeScript on every user request',
          'Replaces PostgreSQL as the primary relational database',
          'Stores user passwords in plaintext cookies',
        ],
        explanation: 'Nginx excels at TLS termination, static serving, compression, and shielding internal Node.js ports.',
      },
      {
        id: 'q-dop2-3',
        question: 'How does a DNS A record differ from a CNAME record?',
        options: [
          'An A record points a hostname directly to an IPv4 address, whereas a CNAME aliases one domain name to another domain name',
          'A records only work for emails while CNAME only works for CSS',
          'CNAME points directly to an IPv4 address while A points to an SSL key',
          'There is no difference between A and CNAME records',
        ],
        explanation: 'DNS A records resolve to numeric IPv4 addresses; CNAME records point to canonical hostnames.',
      },
    ],
  }),

  'devops-4': buildLocalizedLessonDetail({
    topic: 'Production Node.js Processes: PM2, Cluster Mode & UFW Firewall',
    focus: 'Keep Node.js online 24/7 with PM2 Cluster Mode across all CPU cores, perform zero-downtime pm2 reload deployments, and lock down ports with UFW.',
    objectives: [
      'Scale single-threaded Node.js across all VPS CPU cores using PM2 Cluster Mode',
      'Distinguish zero-downtime pm2 reload from disruptive pm2 restart',
      'Harden a Linux VPS with UFW firewall rules allowing only ports 22, 80, and 443 publicly',
    ],
    theorySections: [
      {
        heading: 'PM2 Cluster Mode & Zero-Downtime Reload',
        body: 'A single Node.js process utilizes only 1 CPU core. Running `pm2 start ecosystem.config.cjs` with `exec_mode: "cluster"` and `instances: "max"` spawns one worker per CPU core behind an internal load balancer. During deploys, `pm2 reload` spins up new workers and drains old ones sequentially with zero dropped requests, unlike `pm2 restart` which kills all processes simultaneously.',
      },
      {
        heading: 'VPS Hardening with UFW Firewall',
        body: 'Database ports (`5432` PostgreSQL, `6379` Redis) and internal app port `3000` must NEVER be publicly reachable from the internet. Configure UFW with `default deny incoming` and explicitly allow only SSH (`22`), HTTP (`80`), and HTTPS (`443`).',
      },
    ],
    codeExampleTitle: 'PM2 ecosystem.config.cjs with Cluster Mode and memory guard',
    codeExampleExplanation: 'Runs Node.js workers across all CPU cores with automatic restarts and graceful reload settings.',
    steps: [
      ['Configure PM2 Cluster Mode', 'Set instances: "max" and exec_mode: "cluster" in ecosystem.config.cjs.'],
      ['Deploy with zero downtime', 'Use pm2 reload instead of pm2 restart when rolling out new builds.'],
      ['Lock down VPS ports with UFW', 'Block external access to 5432, 6379, and 3000; expose only 22, 80, and 443.'],
    ],
    hints: [
      'Use pm2 reload (not pm2 restart) in Cluster Mode to deploy updates with zero downtime.',
      'Close ports 5432, 6379, and 3000 in UFW so only Nginx (80/443) and SSH (22) are externally accessible.',
    ],
    mistake: [
      'Leaving PostgreSQL port 5432 or Redis port 6379 open to 0.0.0.0/0 on a public VPS, or running pm2 restart during peak traffic.',
      'Automated internet scanners attack open database ports within minutes, and pm2 restart drops active user requests.',
      'Enable UFW denying all incoming ports except 22/80/443 and deploy via pm2 reload in Cluster Mode.',
    ],
    independent: [
      'Write a PM2 ecosystem configuration and UFW hardening checklist',
      'Produce an ecosystem config enabling cluster mode, production env variables, and max memory restart plus exact UFW allow rules.',
      'Covers multi-core scaling, zero-downtime reload readiness, and minimal exposed firewall ports.',
      'Remember to allow SSH (22) BEFORE enabling UFW so you do not lock yourself out.',
    ],
    practical: {
      title: 'Zero-Downtime PM2 Cluster & UFW Server Hardening',
      brief: 'Configure PM2 Cluster Mode, startup persistence, and strict UFW firewall rules on Ubuntu VPS.',
      steps: [
        'Create ecosystem.config.cjs with exec_mode: "cluster" and instances: "max".',
        'Verify zero-downtime reload behavior via pm2 reload and pm2 save / pm2 startup.',
        'Configure UFW allowing only 22, 80, and 443 while blocking 3000, 5432, and 6379 externally.',
      ],
      deliverable: 'Production process manager config and locked-down Linux firewall profile.',
    },
    quiz: [
      {
        id: 'q-devops4-1',
        question: 'How does pm2 reload differ from pm2 restart when deploying a new version in Cluster Mode?',
        options: [
          'pm2 reload replaces worker processes one by one for zero-downtime deploys, whereas pm2 restart kills and restarts all workers simultaneously causing brief downtime',
          'pm2 reload deletes the database before restarting',
          'pm2 restart works only on Windows laptops',
          'There is no difference between reload and restart',
        ],
        explanation: 'Zero-downtime reloads keep at least one healthy worker serving traffic throughout the rollout.',
      },
      {
        id: 'q-devops4-2',
        question: 'Why must a UFW firewall on a Linux VPS block direct public access to ports 5432 (PostgreSQL), 6379 (Redis), and 3000 (Node.js)?',
        options: [
          'Those services should be reachable only internally on localhost while public traffic enters exclusively through hardened Nginx on 80/443',
          'PostgreSQL refuses to run if port 5432 is closed externally',
          'Closing port 3000 doubles Node.js CPU clock speed',
          'UFW automatically translates SQL into JSON',
        ],
        explanation: 'Exposing databases or internal app ports directly invites brute-force attacks and bypasses Nginx TLS/rate limits.',
      },
      {
        id: 'q-devops4-3',
        question: 'Why do production teams enable Node.js Cluster Mode on a multi-core VPS?',
        options: [
          'Spawns multiple worker processes so a single-threaded Node.js app can utilize every available CPU core concurrently',
          'Turns JavaScript into a multi-threaded C++ binary',
          'Eliminates the need for RAM on the server',
          'Automatically merges Git pull requests',
        ],
        explanation: 'Cluster Mode scales throughput linearly across multi-core servers while adding process redundancy.',
      },
    ],
  }),

  'devops-3': buildLocalizedLessonDetail({
    topic: 'Monitoring, Backups (pg_dump), PWA & Google Play (TWA)',
    focus: 'Protect production data with automated off-site pg_dump backups, configure PWA manifest + Service Worker, and verify Android TWA via assetlinks.json.',
    objectives: [
      'Automate encrypted, off-site PostgreSQL backups with pg_dump and test restoration regularly',
      'Enable installable, offline-capable Progressive Web Apps via Web App Manifest and Service Workers',
      'Configure /.well-known/assetlinks.json so Android Trusted Web Activity (TWA) launches fullscreen without a browser URL bar',
    ],
    theorySections: [
      {
        heading: 'Automated Off-Site Backups (pg_dump) & Isolated Restore Drills (pg_restore)',
        body: 'Schedule daily compressed `pg_dump -Fc` backups uploaded to external cloud storage (S3/R2). Never run a routine restore test directly against your live production database (`-d moja_baza`)! Always rehearse recovery into a brand-new, **isolated drill database**: `createdb -U postgres moja_baza_restore_drill && pg_restore -U postgres -d moja_baza_restore_drill --no-owner --exit-on-error /tmp/backup.dump`, verify record counts (`SELECT COUNT(*) FROM users;`) and RTO (Recovery Time Objective), and then drop the temporary drill database (`dropdb moja_baza_restore_drill`).',
      },
      {
        heading: 'Monitoring vs PWA Installability & Google Play TWA Verification',
        body: 'Combine Uptime checks (`/api/health`), error tracking (Sentry), and structured logs (Pino) for production observability. Separately, a valid `manifest.webmanifest` + Service Worker makes your web app an installable PWA, and serving `/.well-known/assetlinks.json` with your Android package name and SHA-256 signing certificate fingerprint verifies domain ownership so Google Play Trusted Web Activity (TWA) launches fullscreen without a browser address bar.',
      },
    ],
    codeExampleTitle: 'Digital Asset Links (assetlinks.json) and backup verification',
    codeExampleExplanation: 'Verifies Android TWA package ownership for fullscreen Play Store launch alongside off-site backup discipline.',
    steps: [
      ['Automate off-site pg_dump', 'Dump PostgreSQL daily, upload to external object storage, and verify restores.'],
      ['Ship valid PWA metadata', 'Provide manifest.webmanifest icons, standalone display, and a Service Worker.'],
      ['Verify TWA domain ownership', 'Serve /.well-known/assetlinks.json with your exact package_name and SHA-256 fingerprint.'],
    ],
    hints: [
      'Serve /.well-known/assetlinks.json with your Android package name and SHA-256 fingerprint for fullscreen TWA mode.',
      'Store automated pg_dump backups off-site and periodically test restoring them.',
      'Combine manifest.webmanifest and a Service Worker to enable PWA installation and offline caching.',
    ],
    mistake: [
      'Saving database backups on the same VPS disk without testing restores, or deploying a Google Play TWA without /.well-known/assetlinks.json.',
      'A lost VPS destroys both live DB and local backups, and a missing assetlinks.json leaves an ugly Chrome URL bar visible inside your Android app.',
      'Upload encrypted pg_dump archives to separate cloud storage, rehearse restores, and verify assetlinks.json returns HTTP 200 JSON.',
    ],
    independent: [
      'Validate an Android assetlinks.json and PWA manifest contract',
      'Write a verification helper checking that manifest.webmanifest defines standalone display + icons and assetlinks.json includes valid package_name and SHA-256 fingerprints.',
      'Flags missing icons, wrong display mode, or malformed SHA-256 fingerprints accurately.',
      'Check that display === "standalone" and sha256_cert_fingerprints is a non-empty array.',
    ],
    practical: {
      title: 'Disaster Recovery Backup Script & TWA Verification Setup',
      brief: 'Automate off-site pg_dump backups and verify PWA + Android TWA assetlinks.json.',
      steps: [
        'Write a cron backup script piping pg_dump -Fc to external S3/R2 storage.',
        'Verify manifest.webmanifest and Service Worker registration in Lighthouse.',
        'Publish /.well-known/assetlinks.json with your Play Console SHA-256 key fingerprint.',
      ],
      deliverable: 'Verified backup strategy and Play Store-ready PWA/TWA deployment config.',
    },
    quiz: [
      {
        id: 'q-dop3-1',
        question: 'Why must a web app wrapped for Google Play using Trusted Web Activity (TWA) serve /.well-known/assetlinks.json?',
        options: [
          'It cryptographically links your domain to your Android app’s SHA-256 signing key so Android launches the app fullscreen without a Chrome URL bar',
          'It stores PostgreSQL database passwords for the Android phone',
          'It replaces the need for HTTPS certificates',
          'It compiles React JSX into Swift automatically',
        ],
        explanation: 'Digital Asset Links verify mutual ownership between your HTTPS origin and signed Android APK/AAB.',
      },
      {
        id: 'q-dop3-2',
        question: 'Why are automated, tested off-site pg_dump backups essential for any production app?',
        options: [
          'They protect against accidental data deletion, disk failure, or server compromise and ensure you can actually restore data during an outage',
          'pg_dump speeds up CSS animations in Safari',
          'Backups stored on the same VPS disk survive full server destruction',
          'PostgreSQL deletes all tables every 30 days automatically',
        ],
        explanation: 'Off-site, restore-tested backups are your ultimate safety net against catastrophic data loss.',
      },
      {
        id: 'q-dop3-3',
        question: 'Which two core web technologies work together to make a web application an installable, offline-capable PWA?',
        options: [
          'Web App Manifest (manifest.webmanifest) and a registered Service Worker',
          'FTP and Telnet',
          'XMLHttpRequest and inline style attributes',
          'SQLite and SSH keys',
        ],
        explanation: 'The Web App Manifest defines install metadata and icons while the Service Worker powers caching and offline support.',
      },
    ],
  }),

  'next-1': buildLocalizedLessonDetail({
    topic: 'Next.js App Router: React Server Components, SSR & Server Actions',
    focus: 'Leverage React Server Components (RSC) to keep heavy dependencies off the browser bundle, mark interactive leaves with "use client", and mutate cleanly via Server Actions.',
    objectives: [
      'Understand why React Server Components render on the server and ship zero component JS to the browser',
      'Know exactly when to add the "use client" directive (hooks, event listeners, browser APIs)',
      'Perform server-side mutations cleanly with "use server" Server Actions and revalidatePath()',
    ],
    theorySections: [
      {
        heading: 'RSC Payload vs Initial SSR HTML vs Client Component JS Bundles',
        body: 'In Next.js App Router, three distinct artifacts work together: (1) **React Server Components (RSC)** execute exclusively on the server and produce a serialized **RSC Payload** (virtual tree description + resolved props for Client Components) while shipping **0 KB of component JavaScript** to the browser; (2) **SSR HTML** renders both Server and Client Components into fast initial HTML on first page load; and (3) **Client Components (`"use client"`)** download their JS bundle and hydrate in the browser strictly for interactive leaves (`useState`, `useEffect`, `onClick`).',
      },
      {
        heading: 'Hardened Server Actions ("use server"): Auth Guard + Zod Validation + revalidatePath',
        body: 'Every `"use server"` Server Action is compiled into a publicly reachable HTTP POST endpoint. Never pass unvalidated `formData.get(...) as string` straight to Prisma! Inside every Server Action, always: (1) verify the caller’s session and role (`const user = await getCurrentUser(); if (!user || user.role !== "INSTRUCTOR") throw new Error("403");`), (2) validate untrusted inputs with **Zod** (`CreateCourseSchema.safeParse(...)`), and (3) mutate the database and call `revalidatePath("/courses")`.',
      },
    ],
    codeExampleTitle: 'Server Component reading data with a Client interactive leaf and Server Action',
    codeExampleExplanation: 'Keeps data fetching and mutations on the server while confining browser JS to the small interactive widget.',
    steps: [
      ['Keep parent layouts as Server Components', 'Fetch data directly on the server so heavy code stays out of the client bundle.'],
      ['Isolate interactivity with "use client"', 'Push "use client" down to small buttons, forms, or stateful widgets.'],
      ['Mutate via Server Actions', 'Validate, check auth, write to DB, and call revalidatePath() inside "use server" functions.'],
    ],
    hints: [
      'Server Components run exclusively on the server and never ship their code or server-only imports to the browser.',
      'Add "use client" only when a component needs React hooks (useState/useEffect), event handlers, or browser APIs.',
      'Always validate inputs and check authentication inside Server Actions just like REST API endpoints.',
    ],
    mistake: [
      'Placing "use client" at the root layout.tsx or skipping authentication checks inside Server Actions.',
      'Marking the root layout as a Client Component forces huge subtrees into browser bundles, and unauthenticated Server Actions are publicly callable HTTP endpoints.',
      'Keep layouts as Server Components, push "use client" to interactive leaves, and enforce Zod + auth checks inside every Server Action.',
    ],
    independent: [
      'Split a dashboard into Server Component data loader + Client filter widget',
      'Architect a clean component boundary separating server-loaded catalog rendering from an interactive client search/filter component.',
      'Server-rendered list stays clean while client state handles filtering without extra API boilerplate.',
      'Pass serializable plain JSON props from the Server Component down to the Client Component.',
    ],
    practical: {
      title: 'Next.js App Router RSC Page & Authenticated Server Action',
      brief: 'Build an RSC-powered page with a small Client form invoking a validated Server Action.',
      instructions: 'Design a clean Server Component + Client Component boundary and implement a validated Server Action that mutates data and triggers cache revalidation.',
      steps: [
        'Render initial data inside an async Server Component without shipping DB libraries to the client.',
        'Extract interactive form state into a focused "use client" component.',
        'Implement a "use server" action with Zod validation, auth check, and revalidatePath().',
      ],
      deliverable: 'Zero-bloat Next.js App Router architecture with secure Server Actions.',
    },
    quiz: [
      {
        id: 'q-nxt1-1',
        question: 'What is a major performance advantage of React Server Components (RSC) in Next.js App Router?',
        options: [
          'Their code and server-only dependencies execute solely on the server and are never included in the browser JavaScript bundle',
          'They run directly inside the user’s GPU shader pipeline',
          'They eliminate HTML completely in favor of binary frames',
          'They allow useState to persist inside PostgreSQL automatically',
        ],
        explanation: 'Zero-bundle Server Components reduce client JavaScript download and parse times significantly.',
      },
      {
        id: 'q-nxt1-2',
        question: 'When must you add the "use client" directive at the top of a Next.js App Router component file?',
        options: [
          'When the component uses React hooks (useState, useEffect), DOM event listeners (onClick), or browser-only APIs (window, localStorage)',
          'On every single component in the project without exception',
          'Whenever the component renders an <h1> heading',
          'Whenever the component executes an SQL query on PostgreSQL',
        ],
        explanation: 'Server Components cannot run browser hooks or event handlers, so interactive leaves opt into "use client".',
      },
      {
        id: 'q-nxt1-3',
        question: 'What are Next.js Server Actions ("use server") primarily designed for?',
        options: [
          'Executing secure async server-side data mutations directly from forms or UI handlers and revalidating cached pages via revalidatePath()',
          'Replacing CSS media queries on mobile devices',
          'Mining cryptocurrency in the user’s browser tab',
          'Bypassing server-side input validation',
        ],
        explanation: 'Server Actions simplify mutations while still requiring full server-side validation and authorization.',
      },
    ],
  }),

  'next-2': buildLocalizedLessonDetail({
    topic: 'Real-Time Communication: WebSockets, Socket.io & SSE',
    focus: 'Build low-latency bidirectional features with WebSockets and Socket.io Rooms, and choose lightweight Server-Sent Events (SSE) when updates flow one-way.',
    objectives: [
      'Understand why persistent full-duplex WebSockets outperform short HTTP polling for real-time apps',
      'Distinguish io.to(room).emit() (includes sender) from socket.to(room).emit() (excludes sender)',
      'Choose Server-Sent Events (SSE) over WebSockets when data flows strictly server -> client',
    ],
    theorySections: [
      {
        heading: 'WebSockets & Socket.io Rooms',
        body: 'HTTP polling repeatedly opens requests every second asking "anything new?", wasting bandwidth and adding latency. A **WebSocket** upgrades once into a persistent full-duplex TCP channel where client and server push messages in milliseconds. In Socket.io, organize users into isolated **Rooms** (`socket.join("room-42")`): `io.to(room).emit(...)` broadcasts to everyone in the room including the sender, while `socket.to(room).emit(...)` sends to everyone in the room EXCEPT the sender (ideal for "User is typing...").',
      },
      {
        heading: 'When to Choose Server-Sent Events (SSE)',
        body: 'If updates flow only in one direction from server to browser — such as live notifications, stock tickers, build logs, or streaming AI tokens — native **Server-Sent Events (`EventSource`)** over standard HTTP are simpler, auto-reconnect natively, and work cleanly through proxies.',
      },
    ],
    codeExampleTitle: 'Socket.io room broadcast with sender vs others distinction',
    codeExampleExplanation: 'Shows authenticated room joining, message broadcasting with io.to, and typing notifications with socket.to.',
    steps: [
      ['Join scoped rooms', 'Group connected clients into room channels instead of broadcasting globally.'],
      ['Choose the right emit scope', 'Use io.to(room) for chat messages and socket.to(room) for typing indicators.'],
      ['Pick SSE for one-way streams', 'Use lightweight EventSource when clients only listen to server pushes.'],
    ],
    hints: [
      'io.to(room).emit sends to everyone in the room INCLUDING the sender; socket.to(room).emit EXCLUDES the sender.',
      'Persistent full-duplex WebSockets eliminate repetitive HTTP polling overhead.',
      'Use Server-Sent Events (SSE) when real-time updates flow strictly one-way from server to client.',
    ],
    mistake: [
      'Polling an API every 500 ms with setInterval or broadcasting private room messages globally via io.emit().',
      'Aggressive polling hammers servers and batteries, while un-scoped io.emit leaks private chat or notifications to every connected user.',
      'Use scoped Socket.io rooms with server-side authorization checks, or SSE for one-way streams.',
    ],
    independent: [
      'Implement an in-memory room pub/sub event hub',
      'Build a RoomHub class supporting join(room, clientId), broadcastAll(room, msg), and broadcastOthers(room, senderId, msg).',
      'Accurately delivers messages to all room members vs excluding the sender, with zero cross-room leakage.',
      'Store room memberships in a Map<string, Set<string>> for O(1) join and leave operations.',
    ],
    practical: {
      title: 'Real-Time Room Chat & Typing Indicator Architecture',
      brief: 'Design a Socket.io room server with authenticated joins, chat delivery, and typing indicators.',
      steps: [
        'Authenticate socket handshakes before joining any private room.',
        'Broadcast persisted chat messages via io.to(roomId).emit("message:new").',
        'Emit typing indicators exclusively to peers using socket.to(roomId).emit("typing").',
      ],
      deliverable: 'Scoped real-time messaging handler with clean disconnect cleanup.',
    },
    quiz: [
      {
        id: 'q-nxt2-1',
        question: 'In Socket.io, what is the exact difference between io.to(room).emit(...) and socket.to(room).emit(...)?',
        options: [
          'io.to(room).emit sends to every socket in the room including the sender, while socket.to(room).emit sends to everyone in the room EXCEPT the sender',
          'socket.to(room) sends only to the database while io.to sends to the browser',
          'io.to(room) requires HTTP polling while socket.to uses UDP',
          'They behave identically in all scenarios',
        ],
        explanation: 'Use io.to for shared chat messages everyone should see, and socket.to for "typing..." notices meant for other peers.',
      },
      {
        id: 'q-nxt2-2',
        question: 'Why does a WebSocket outperform short HTTP polling for interactive real-time chat or collaborative apps?',
        options: [
          'It keeps a single persistent full-duplex TCP connection open so server and client push frames immediately without repeated HTTP header overhead',
          'WebSockets work without an internet connection',
          'HTTP cannot transmit UTF-8 text messages',
          'WebSockets automatically store messages in PostgreSQL',
        ],
        explanation: 'Persistent bidirectional frames eliminate wasteful empty poll requests and cut latency to milliseconds.',
      },
      {
        id: 'q-nxt2-3',
        question: 'When is Server-Sent Events (SSE / EventSource) often a cleaner choice than full WebSockets?',
        options: [
          'When real-time data flows strictly one-way from server to client (e.g., live notifications, build logs, price tickers, streaming responses)',
          'When building a 60 FPS multiplayer action game requiring binary UDP packets',
          'When the client needs to upload 5 GB video files over the same stream',
          'When the backend has no HTTP server',
        ],
        explanation: 'SSE runs over plain HTTP with built-in browser reconnection and far less infrastructure complexity for unidirectional feeds.',
      },
    ],
  }),

  'next-3': buildLocalizedLessonDetail({
    topic: 'Redis Caching, Background Queues (BullMQ) & Core Web Vitals',
    focus: 'Accelerate hot reads with Redis Cache-Aside + TTL, offload heavy work into BullMQ queues, and optimize Core Web Vitals (LCP, INP, CLS).',
    objectives: [
      'Implement Cache-Aside with explicit TTL in Redis to shield PostgreSQL from hot read spikes',
      'Offload slow tasks (emails, PDFs, video transcoding) to Redis + BullMQ background queues with retries',
      'Optimize Core Web Vitals: LCP (Largest Contentful Paint), INP (Interaction to Next Paint), and CLS (Cumulative Layout Shift)',
    ],
    theorySections: [
      {
        heading: 'Redis Cache-Aside & BullMQ Background Queues',
        body: 'In **Cache-Aside**, the API checks Redis first (sub-millisecond RAM lookup); on a cache miss, it queries PostgreSQL, stores the result in Redis with a TTL (`EX 60`), and returns it. For heavy work like generating PDF certificates or sending 500 emails, push a job onto a **BullMQ** queue so the HTTP request responds in 20 ms while background workers process jobs reliably with exponential-backoff retries.',
      },
      {
        heading: 'Core Web Vitals: LCP, INP & CLS',
        body: 'Google measures real user experience with three Core Web Vitals: **LCP** (how fast the main hero image/headline paints — hurt by unoptimized images and render-blocking scripts), **INP** (responsiveness to clicks/typing — hurt by long main-thread JS tasks), and **CLS** (Cumulative Layout Shift — prevented by setting explicit `width`/`height` or `aspect-ratio` on images and ads).',
      },
    ],
    codeExampleTitle: 'Cache-Aside helper with TTL expiration and miss loader',
    codeExampleExplanation: 'Returns cached values immediately while unexpired, otherwise loads fresh data and caches it with a TTL.',
    steps: [
      ['Check fast cache first', 'Look up the key in memory/Redis and return immediately if unexpired.'],
      ['Fallback and populate with TTL', 'On cache miss, fetch from the primary source and store with a finite TTL.'],
      ['Reserve layout dimensions', 'Prevent CLS with explicit image dimensions and keep slow jobs in background queues.'],
    ],
    hints: [
      'CLS (Cumulative Layout Shift) measures unexpected page jumps — always reserve width/height on images.',
      'Offload slow emails or PDF generation to Redis + BullMQ background queues instead of blocking HTTP requests.',
      'Optimize hero images (WebP/AVIF, preload) and defer non-critical scripts to achieve fast LCP.',
    ],
    mistake: [
      'Generating PDFs or sending emails synchronously inside an HTTP route, or rendering hero images without width/height dimensions.',
      'Blocking HTTP requests causes 504 timeouts and drops retries on crash, while unsized images cause jarring layout shifts (poor CLS).',
      'Enqueue slow tasks in BullMQ with automatic retries, cache hot reads with TTL, and size all media explicitly.',
    ],
    independent: [
      'Implement an in-memory TTL Cache-Aside manager',
      'Write a generic getOrSet(key, ttlMs, loader) cache helper that caches resolved values until TTL expires and tracks hit/miss metrics.',
      'Invokes loader only on cold/expired keys and returns cached values instantaneously on hits.',
      'Compare Date.now() against expiresAt before returning a cached entry.',
    ],
    practical: {
      title: 'Redis Cache-Aside, BullMQ Worker & Core Web Vitals Audit',
      brief: 'Add TTL caching, background job processing, and Lighthouse Core Web Vitals fixes.',
      steps: [
        'Wrap a hot catalog endpoint in Redis Cache-Aside with a 60-second TTL.',
        'Move welcome email dispatch into a BullMQ queue with 3 retry attempts.',
        'Fix LCP hero image sizing and reserve aspect-ratio space to bring CLS to 0.00.',
      ],
      deliverable: 'High-throughput caching/queue layer and optimized Core Web Vitals score.',
    },
    quiz: [
      {
        id: 'q-nxt3-1',
        question: 'Which Core Web Vital specifically measures unexpected visual jumping of elements while a page loads?',
        options: [
          'CLS (Cumulative Layout Shift)',
          'TTFB (Time to First Byte)',
          'DNS TTL',
          'SQL QPS',
        ],
        explanation: 'CLS quantifies layout instability; reserving explicit image and embed dimensions keeps CLS near zero.',
      },
      {
        id: 'q-nxt3-2',
        question: 'Why should heavy operations like PDF generation or sending bulk emails run in a Redis + BullMQ background queue rather than synchronously inside an Express route?',
        options: [
          'HTTP responses return immediately without timing out, and failed background jobs retry automatically with backoff',
          'Express routes cannot call async functions',
          'BullMQ eliminates the need for a database',
          'Browsers block HTTP responses faster than 5 seconds',
        ],
        explanation: 'Decoupling slow work into queues improves perceived speed, reliability, and backpressure handling.',
      },
      {
        id: 'q-nxt3-3',
        question: 'Which common frontend mistake most severely degrades LCP (Largest Contentful Paint)?',
        options: [
          'Serving a huge uncompressed 4 MB hero image alongside render-blocking scripts',
          'Adding aria-label attributes to buttons',
          'Using semantic <main> and <header> tags',
          'Setting explicit width and height on images',
        ],
        explanation: 'Heavy unoptimized hero assets and render-blocking resources delay painting the primary above-the-fold element.',
      },
    ],
  }),

  'next-4': buildLocalizedLessonDetail({
    topic: 'Modular Monoliths, Microservices, API Gateway & Horizontal Scaling',
    focus: 'Design scalable distributed architectures pragmatically: start with a Modular Monolith, scale stateless nodes horizontally behind a Load Balancer, and route cleanly through an API Gateway.',
    objectives: [
      'Contrast Horizontal Scaling (adding stateless instances behind a Load Balancer) with Vertical Scaling (bigger single server)',
      'Understand the role of an API Gateway as a unified edge entry point for routing, auth, and rate limiting',
      'Apply pragmatic architecture: start with a Modular Monolith and extract Microservices only when team size and domain scale justify it',
    ],
    theorySections: [
      {
        heading: 'Horizontal vs Vertical Scaling & API Gateway',
        body: '**Vertical Scaling** upgrades one machine with more CPU/RAM until you hit hardware ceilings and single-point-of-failure limits. **Horizontal Scaling** runs multiple stateless app instances behind a **Load Balancer** (keeping shared sessions in Redis and files in S3). In multi-service architectures, an **API Gateway** acts as the single public front door handling routing, JWT verification, rate limiting, and observability.',
      },
      {
        heading: 'Modular Monolith First, Microservices When Needed',
        body: 'Microservices introduce distributed network latency, eventual consistency, complex deployments, and tracing overhead. High-performing teams start with a cleanly structured **Modular Monolith** with strict internal domain boundaries, and extract specific bottlenecks into independent services only when scaling or multiple autonomous teams genuinely demand it.',
      },
    ],
    codeExampleTitle: 'Stateless service router and round-robin load balancer simulation',
    codeExampleExplanation: 'Demonstrates stateless horizontal request distribution across healthy backend instances.',
    steps: [
      ['Keep app instances stateless', 'Store sessions in Redis and files in S3 so any instance can serve any request.'],
      ['Route via Gateway / Load Balancer', 'Centralize rate limiting, auth verification, and health-aware traffic routing.'],
      ['Enforce modular boundaries', 'Start with a Modular Monolith and extract services only on clear scaling triggers.'],
    ],
    hints: [
      'Horizontal scaling adds more stateless server instances behind a Load Balancer; vertical scaling upgrades one server’s CPU/RAM.',
      'Start with a well-structured Modular Monolith and move to Microservices only when team size and scale justify distributed complexity.',
    ],
    mistake: [
      'Splitting a brand-new 2-person startup MVP into 12 Microservices or storing user sessions in local server RAM while scaling horizontally.',
      'Premature microservices bury small teams in DevOps overhead, and in-memory sessions break randomly whenever a Load Balancer routes a user to instance #2.',
      'Build a stateless Modular Monolith first, keep shared state in PostgreSQL/Redis, and extract services deliberately.',
    ],
    independent: [
      'Implement a health-aware Round-Robin Load Balancer & Gateway router',
      'Write a router that dispatches incoming paths to registered services and load-balances across healthy instances while skipping unhealthy nodes.',
      'Skips unhealthy instances automatically and returns 503 when no healthy backend exists.',
      'Filter instances by `inst.healthy` before applying modulo round-robin indexing.',
    ],
    practical: {
      title: 'Stateless Modular Monolith to Multi-Instance Architecture Plan',
      brief: 'Prepare a Full Stack app for horizontal scaling behind a Load Balancer and API Gateway.',
      steps: [
        'Move in-memory sessions and rate-limit counters into shared Redis.',
        'Configure health-checked round-robin routing across multiple stateless API instances.',
        'Document clear domain boundaries inside the Modular Monolith for future service extraction.',
      ],
      deliverable: 'Scalable architecture blueprint with stateless horizontal scaling readiness.',
    },
    quiz: [
      {
        id: 'q-next4-1',
        question: 'How does Horizontal Scaling differ from Vertical Scaling?',
        options: [
          'Horizontal scaling adds more server instances behind a Load Balancer, while Vertical scaling upgrades CPU/RAM on a single machine',
          'Horizontal scaling only applies to CSS Flexbox layouts',
          'Vertical scaling requires Kubernetes while Horizontal scaling uses a single laptop',
          'Horizontal scaling stores all data inside browser cookies',
        ],
        explanation: 'Horizontal scaling provides high availability and virtually unbounded growth for stateless workloads.',
      },
      {
        id: 'q-next4-2',
        question: 'What is the primary responsibility of an API Gateway in a distributed backend?',
        options: [
          'Acting as a single public entry point that handles request routing, authentication checks, rate limiting, and logging across downstream services',
          'Replacing PostgreSQL tables with flat JSON files',
          'Rendering Tailwind CSS styles inside the browser',
          'Compiling Docker images on every user click',
        ],
        explanation: 'An API Gateway centralizes cross-cutting edge concerns so downstream services stay focused on business logic.',
      },
      {
        id: 'q-next4-3',
        question: 'Why do experienced architects recommend starting new products as a Modular Monolith rather than immediate Microservices?',
        options: [
          'A Modular Monolith delivers fast iteration, simple deploys, and clean internal boundaries without premature distributed-systems complexity',
          'Node.js cannot communicate over HTTP between two servers',
          'Microservices do not support TypeScript or SQL',
          'Monoliths can never be refactored later',
        ],
        explanation: 'Clear module boundaries give you clean code today and make targeted service extraction straightforward if scale later demands it.',
      },
    ],
  }),

  'career-1': buildLocalizedLessonDetail({
    topic: 'Standout Full Stack Portfolio, Engineering CV & Live Demo Polish',
    focus: 'Build a hiring-ready engineering portfolio featuring realistic full-stack projects, clear READMEs with live demos, and measurable impact statements.',
    objectives: [
      'Understand what Tech Leads actually inspect in GitHub repos (architecture, tests, edge cases, clean README + live demo)',
      'Structure a high-signal project README (business problem, live demo, screenshots, tech stack, local setup)',
      'Replace generic tutorial ToDo clones with domain-focused Full Stack apps featuring auth, database, tests, and live deployment',
    ],
    theorySections: [
      {
        heading: 'What Tech Leads Check in 90 Seconds',
        body: 'Hiring managers rarely read 10,000 lines of code on first glance. They open your **live demo URL**, scan your **README.md** (problem solved, architecture overview, screenshots, test credentials), and inspect 2–3 core files looking for clean modularity, TypeScript rigor, error handling, and automated tests.',
      },
      {
        heading: 'Impact-Driven Engineering CV & Realistic Projects',
        body: 'One deployed Full Stack app solving a real problem (e.g., booking system, SaaS invoicing, analytics platform with auth, PostgreSQL, tests, and CI/CD) beats ten identical tutorial ToDo clones. Frame CV bullet points around concrete engineering outcomes and technologies used.',
      },
    ],
    codeExampleTitle: 'High-signal engineering portfolio case study structure',
    codeExampleExplanation: 'Models structured project metadata highlighting problem statement, architecture, live demo, and test coverage.',
    steps: [
      ['Ship a working live demo', 'Deploy every featured project with a zero-friction guest/demo login flow.'],
      ['Write a recruiter-ready README', 'Document business problem, live URL, screenshots, tech stack, and setup steps.'],
      ['Highlight engineering craft', 'Showcase TypeScript safety, automated tests, error handling, and clean commit history.'],
    ],
    hints: [
      'Tech Leads inspect clean architecture, automated tests, edge-case handling, and a working live demo.',
      'Every flagship README should cover the business problem, live demo link, screenshots, tech stack, and local setup.',
      'Realistic domain apps with auth, database, tests, and deployment stand out far above generic ToDo clones.',
    ],
    mistake: [
      'Listing 6 broken GitHub links with empty default Vite READMEs and zero live deployments.',
      'Recruiters and Tech Leads skip repos that cannot be evaluated live or look copied verbatim from a 20-minute tutorial.',
      'Curate 2–3 polished, deployed Full Stack projects with sharp READMEs, clean code, and automated test suites.',
    ],
    independent: [
      'Build a portfolio project readiness auditor',
      'Write a validator that scores a portfolio project object on liveDemoUrl, readmeSections, hasTests, hasAuth, and architectureNotes.',
      'Identifies missing hiring-critical elements clearly and passes only truly deployment-ready projects.',
      'Verify non-empty HTTPS liveDemoUrl, tests flag, and required README sections.',
    ],
    practical: {
      title: 'Hiring-Ready Flagship Project README & Portfolio Card',
      brief: 'Polish your flagship Full Stack repository README and portfolio presentation for Tech Lead review.',
      instructions: 'Audit and assemble a complete portfolio project case study including business problem, architecture summary, live demo link, tech stack, and test verification notes.',
      steps: [
        'Write a structured README covering Problem, Live Demo, Screenshots, Stack, Architecture, and Local Setup.',
        'Verify your live demo works end-to-end with zero console errors.',
        'Add 3 concise impact-focused CV bullet points tied directly to the deployed project.',
      ],
      deliverable: 'Recruiter- and Tech-Lead-ready portfolio case study.',
    },
    quiz: [
      {
        id: 'q-car1-1',
        question: 'What do Tech Leads primarily look for when reviewing a Junior Full Stack candidate’s flagship GitHub project?',
        options: [
          'Clean architecture, automated tests, thoughtful edge-case handling, a clear README, and a working live demo',
          'Whether the repository has at least 500 unformatted console.log statements',
          'Whether all code is written inside one giant 5,000-line App.tsx file',
          'Whether the project hides its source code behind a paywall',
        ],
        explanation: 'Readable structure, tests, error handling, and a working deployed demo demonstrate real job readiness.',
      },
      {
        id: 'q-car1-2',
        question: 'Which core sections make a GitHub project README immediately compelling to hiring managers?',
        options: [
          'Business problem solved, live demo link, screenshots/GIF, tech stack, and clear local setup instructions',
          'Only the default "This template provides a minimal setup to get React working in Vite"',
          'A copy-pasted copy of the entire node_modules folder',
          'Only a single sentence saying "My portfolio project"',
        ],
        explanation: 'A great README communicates engineering context and lets reviewers verify your work in under a minute.',
      },
      {
        id: 'q-car1-3',
        question: 'Which portfolio strategy makes a Junior Full Stack Developer stand out most strongly?',
        options: [
          '2–3 realistic domain applications featuring authentication, database persistence, tests, and live deployment',
          '15 identical calculator and ToDo tutorial clones without live URLs',
          'Listing 40 programming languages on a CV with zero public code',
          'Cloning a template without changing the placeholder text',
        ],
        explanation: 'Depth, realism, testing, and live production deployment beat quantity every time.',
      },
    ],
  }),

  'career-2': buildLocalizedLessonDetail({
    topic: 'Technical Interview Prep: JS, React, Node.js, SQL & System Design',
    focus: 'Master high-frequency Full Stack interview topics — including Event Loop Microtasks vs Macrotasks — and communicate architectural trade-offs calmly.',
    objectives: [
      'Predict JavaScript Event Loop execution order accurately (Call Stack -> Microtask Queue -> Macrotask Queue)',
      'Think aloud clearly during interviews, weigh trade-offs honestly, and avoid bluffing when uncertain',
      'Ask sharp reverse-interview questions about Code Review, CI/CD, onboarding, and engineering challenges',
    ],
    theorySections: [
      {
        heading: 'Event Loop Mastery: Microtasks Before Macrotasks',
        body: 'A classic JavaScript interview question mixes synchronous `console.log`, `setTimeout(..., 0)` (Macrotask), and `Promise.resolve().then(...)` (Microtask). Remember the strict priority rule: synchronous Call Stack runs first, then the **entire Microtask Queue** (`Promise.then`, `queueMicrotask`) drains completely BEFORE the Event Loop picks up the next **Macrotask** (`setTimeout`, `setInterval`).',
      },
      {
        heading: 'Senior Communication Style in Technical Interviews',
        body: 'Interviewers evaluate how you collaborate as much as syntax recall. Narrate your reasoning out loud, state trade-offs (e.g., SQL vs NoSQL, SSR vs SPA), be honest if you would double-check docs for an exact API signature, and close by asking thoughtful questions about their Code Review workflow, CI/CD, and upcoming engineering challenges.',
      },
    ],
    codeExampleTitle: 'Event Loop ordering trace: Sync -> Microtask -> Macrotask',
    codeExampleExplanation: 'Illustrates why Promise.then callbacks always execute before setTimeout(..., 0) callbacks.',
    steps: [
      ['Trace synchronous code first', 'Execute top-level Call Stack statements in order.'],
      ['Drain Microtasks next', 'Run every queued Promise.then / queueMicrotask callback completely.'],
      ['Run Macrotasks last', 'Execute scheduled setTimeout / timer callbacks after microtasks finish.'],
    ],
    hints: [
      'Microtasks (Promise.then, queueMicrotask) always drain completely before Macrotasks (setTimeout).',
      'Think aloud during interviews, discuss trade-offs clearly, and never bluff when unsure.',
      'Prepare reverse-interview questions about Code Review, testing culture, CI/CD, and onboarding.',
    ],
    mistake: [
      'Assuming setTimeout(fn, 0) runs before Promise.resolve().then(fn), or going completely silent when stuck in an interview.',
      'Confusing task queues fails classic JS questions, while silence prevents interviewers from seeing your problem-solving process or offering helpful nudges.',
      'Memorize Sync -> Microtask -> Macrotask order and narrate every assumption and trade-off aloud.',
    ],
    independent: [
      'Build an Event Loop execution-order predictor',
      'Write a function that accepts a list of scheduled tasks tagged sync, microtask, or macrotask and returns their exact JavaScript Event Loop execution order.',
      'Outputs all sync tasks first, then all microtasks in FIFO order, then macrotasks in FIFO order.',
      'Partition tasks cleanly into three buckets while preserving insertion order within each bucket.',
    ],
    practical: {
      title: 'Mock Technical Interview Playbook & Trade-Off Sheet',
      brief: 'Prepare crisp 60-second explanations for JS Event Loop, React rendering, REST/SQL, and reverse questions.',
      steps: [
        'Write concise explanations with real project examples for Event Loop, Closures, CORS, ACID, and N+1.',
        'Rehearse narrating a bug fix aloud focusing on root cause and trade-offs.',
        'Prepare 4 thoughtful questions about the team’s Code Review, CI/CD, and engineering roadmap.',
      ],
      deliverable: 'Structured technical interview playbook backed by real portfolio examples.',
    },
    quiz: [
      {
        id: 'q-car2-1',
        question: 'In JavaScript’s Event Loop, which queued callback always executes first once the synchronous Call Stack becomes empty?',
        options: [
          'Microtasks (Promise.then, queueMicrotask) always drain completely before Macrotasks (setTimeout)',
          'Macrotasks (setTimeout) always run before Microtasks',
          'Execution order is chosen randomly by V8',
          'Neither runs until the user clicks the mouse',
        ],
        explanation: 'The Event Loop drains the entire Microtask Queue after each task before advancing to the next Macrotask.',
      },
      {
        id: 'q-car2-2',
        question: 'What is the strongest approach if an interviewer asks about a specific API method you don’t remember word-for-word?',
        options: [
          'Think aloud, explain the underlying concept and trade-offs clearly, and honestly say you would check docs for the exact signature',
          'Stay completely silent until the interview ends',
          'Invent a fake method name and insist it exists',
          'Skip the question without explaining your thought process',
        ],
        explanation: 'Engineering teams hire clear communicators with solid fundamentals — not memorized documentation dumps.',
      },
      {
        id: 'q-car2-3',
        question: 'Which questions at the end of a technical interview signal genuine engineering maturity?',
        options: [
          'Questions about their Code Review process, CI/CD testing practices, current technical challenges, and onboarding expectations',
          'Saying "No questions at all" immediately',
          'Asking whether they ever skip writing tests to go faster',
          'Asking only what brand of coffee machine they own',
        ],
        explanation: 'Thoughtful engineering questions show you care about code quality, team collaboration, and real impact.',
      },
    ],
  }),

  'career-4': buildLocalizedLessonDetail({
    topic: 'Algorithms & Data Structures for Live Coding: Big-O & HashMaps',
    focus: 'Optimize O(N²) nested loops into O(N) solutions using Map/Set O(1) lookups and solve Live Coding problems systematically.',
    objectives: [
      'Analyze time complexity accurately (O(1), O(log N), O(N), O(N²)) and spot quadratic nested-loop bottlenecks',
      'Replace nested array scans with HashMap (Map) or Set lookups to achieve O(1) average lookup and O(N) total runtime',
      'Follow a structured Live Coding framework: clarify edge cases -> walk through an example -> code -> test',
    ],
    theorySections: [
      {
        heading: 'From O(N²) Nested Loops to O(N) with Map & Set',
        body: 'Comparing every item in an array against every other item with nested `for` loops runs in **O(N²)** time — fine for 50 elements, catastrophic for 100,000 (10 billion iterations!). Indexing seen values in a JavaScript `Map` or `Set` gives **O(1)** average `.has()` / `.get()` lookups, turning classic problems like Two Sum, duplicate detection, and frequency counting into crisp **O(N)** solutions.',
      },
      {
        heading: 'The 4-Step Live Coding Framework',
        body: 'Never jump straight into typing code the second a prompt appears. First **clarify requirements and edge cases** (empty input, duplicates, negative numbers, unsorted data), second **walk through a small example** and state Big-O complexity, third **write clean modular code**, and fourth **trace edge cases aloud** to catch off-by-one bugs yourself.',
      },
    ],
    codeExampleTitle: 'O(N) Two Sum solver using a JavaScript Map',
    codeExampleExplanation: 'Eliminates nested O(N²) loops by storing visited complements in a Map with O(1) average lookup.',
    steps: [
      ['Clarify constraints & edge cases', 'Confirm input bounds, duplicates, empty arrays, and expected return format before coding.'],
      ['Index with Map or Set', 'Store visited items in a Map/Set for O(1) lookups instead of nested loops.'],
      ['Verify complexity and edge cases', 'State O(N) time/space complexity and dry-run tricky inputs.'],
    ],
    hints: [
      'JavaScript Map.get() and Set.has() provide O(1) average lookup time, turning O(N²) nested loops into O(N).',
      'Always clarify edge cases and walk through a concrete example before writing code in a Live Coding interview.',
    ],
    mistake: [
      'Jumping straight into writing an O(N²) nested loop without clarifying edge cases or considering a Map/Set index.',
      'Missing empty-array/duplicate edge cases or timing out on large inputs costs points even when the naive idea is easy to optimize.',
      'Clarify inputs first, use Map/Set for O(1) lookups whenever searching pairs or duplicates, and dry-run edge cases.',
    ],
    independent: [
      'Optimize a duplicate-pair finder from O(N²) to O(N)',
      'Implement a function findTwoSum(nums, target) using a Map that returns the matching index pair in single-pass O(N) time or null if none exists.',
      'Handles negative numbers, duplicates, and no-solution cases in O(N) time without nested loops.',
      'Compute `const complement = target - nums[i]` and check `seen.has(complement)` before inserting `nums[i]`.',
    ],
    practical: {
      title: 'Live Coding Optimization Drill: Map/Set O(N) Patterns',
      brief: 'Refactor nested-loop algorithms into clean O(N) solutions with explicit edge-case tests.',
      steps: [
        'Solve Two Sum and First Unique Character in O(N) time using Map.',
        'Write unit tests covering empty inputs, single elements, negatives, and duplicates.',
        'Document time and space Big-O complexity clearly in comments.',
      ],
      deliverable: 'Interview-ready O(N) algorithm toolkit with edge-case test coverage.',
    },
    quiz: [
      {
        id: 'q-career4-1',
        question: 'What is the average time complexity of Map.get(key) and Set.has(value) lookups in JavaScript?',
        options: [
          'O(1) constant time on average',
          'O(N²) quadratic time',
          'O(2^N) exponential time',
          'O(N log N) sorting time',
        ],
        explanation: 'Hash-table lookups in Map and Set run in average O(1) time regardless of collection size.',
      },
      {
        id: 'q-career4-2',
        question: 'What is the time complexity of comparing every pair of elements in an array of length N using two nested for loops?',
        options: [
          'O(N²)',
          'O(1)',
          'O(log N)',
          'O(N)',
        ],
        explanation: 'Nested iterations over the same collection of N elements scale quadratically as O(N²).',
      },
      {
        id: 'q-career4-3',
        question: 'What should you do FIRST when given a problem during a Live Coding interview?',
        options: [
          'Clarify requirements and edge cases, walk through a small example, and agree on the approach before writing code',
          'Start typing immediately without reading constraints',
          'Import 10 external npm libraries',
          'Erase the prompt and build a different app',
        ],
        explanation: 'Clarifying edge cases upfront prevents wasted effort and shows disciplined engineering thinking.',
      },
    ],
  }),

  'career-3': buildLocalizedLessonDetail({
    topic: 'Engineering Team Workflow: Agile/Scrum, Asking Great Questions & First 90 Days',
    focus: 'Collaborate smoothly on real software teams: navigate Scrum ceremonies, ask structured unblock questions, and ship small frequent Pull Requests in your first 90 days.',
    objectives: [
      'Apply the 30–45 minute rule: debug independently first, then ask concise structured questions with goal, attempts, error, and hypothesis',
      'Participate effectively in Scrum ceremonies (Daily Stand-up, Sprint Planning, Review, Retrospective)',
      'Succeed in your first 90 days by mapping architecture notes, opening small focused PRs, and welcoming Code Review',
    ],
    theorySections: [
      {
        heading: 'The 30–45 Minute Rule & Structured Questions',
        body: 'Being stuck silently for 6 hours slows the entire Sprint; pinging a Senior after 2 minutes without reading the error breaks focus. After 30–45 minutes of focused investigation, ask a crisp, high-context question containing four elements: (1) **Goal**, (2) **What you already tried**, (3) **Exact error message / minimal repro**, and (4) **Your current hypothesis**.',
      },
      {
        heading: 'Scrum Rituals & Winning Your First 90 Days',
        body: 'The **Daily Stand-up** (15 minutes max) aligns the team on Sprint progress and surfaces blockers early — it is NOT a status interrogation. During your first 90 days, document onboarding friction, study the codebase architecture, keep Pull Requests small and focused so Code Reviews are fast, and treat review feedback as free mentorship.',
      },
    ],
    codeExampleTitle: 'Structured engineering unblock message template',
    codeExampleExplanation: 'Formats goal, prior attempts, exact error, and hypothesis so teammates can unblock you in minutes.',
    steps: [
      ['Timebox solo debugging', 'Investigate logs, docs, and minimal reproductions for 30–45 minutes first.'],
      ['Write a high-context question', 'Include goal, attempts, exact error text, and your best hypothesis.'],
      ['Ship small, clean PRs', 'Keep Pull Requests focused with clear descriptions and passing tests.'],
    ],
    hints: [
      'After 30–45 minutes stuck, ask concisely including your goal, what you tried, the exact error, and a hypothesis.',
      'Daily Stand-ups align Sprint progress and surface blockers quickly within 15 minutes.',
      'In your first 90 days, take architecture notes, open small frequent PRs, and ask focused questions.',
    ],
    mistake: [
      'Sending vague "it doesn’t work" messages with no error output, or hiding a blocker for two full days before admitting you are stuck.',
      'Low-context messages force endless back-and-forth, while silent multi-day stalls derail Sprint commitments.',
      'Follow the 30–45 minute timebox and send structured, reproducible unblock questions early.',
    ],
    independent: [
      'Build a structured PR & Unblock Question formatter',
      'Write a helper that validates a developer’s unblock question contains goal, attempts, exactError, and hypothesis, producing a clean Slack/Teams markdown message.',
      'Rejects vague messages lacking attempts or exact error details and formats complete questions cleanly.',
      'Check that all four fields are non-empty trimmed strings before generating the formatted output.',
    ],
    practical: {
      title: 'First 90 Days Onboarding & Small-PR Engineering Playbook',
      brief: 'Draft a reusable Pull Request template and a structured unblock checklist for your first team role.',
      steps: [
        'Create a concise PR template (Context, Changes, Testing Evidence, Screenshots).',
        'Write a 4-part unblock message template (Goal, Tried, Exact Error, Hypothesis).',
        'Outline your 30/60/90-day onboarding milestones covering setup, small PRs, and feature ownership.',
      ],
      deliverable: 'Practical engineering team collaboration toolkit ready for Day 1 on the job.',
    },
    quiz: [
      {
        id: 'q-car3-1',
        question: 'You have been stuck on a bug for 45 minutes during your first week on a team. What is the best way to ask a Senior Developer for help?',
        options: [
          'Send a concise message stating your goal, what you already tried, the exact error message, and your current hypothesis',
          'Send "Hey, are you free?" and wait silently for 3 hours',
          'Stay silent for 3 days hoping the bug resolves itself',
          'Paste "My code is broken please fix" with zero error logs',
        ],
        explanation: 'High-context, timeboxed questions respect teammates’ focus and usually unblock you in minutes.',
      },
      {
        id: 'q-car3-2',
        question: 'What is the primary goal of a Scrum Daily Stand-up meeting?',
        options: [
          'Quickly align the team on Sprint progress toward the Sprint Goal and surface blockers early (in ~15 minutes)',
          'Conduct a 2-hour deep architectural debate on every ticket',
          'Review every line of CSS written during the month',
          'Replace automated unit testing in CI',
        ],
        explanation: 'Short, focused Daily Stand-ups keep work flowing and let teammates swarm on blockers right away.',
      },
      {
        id: 'q-car3-3',
        question: 'Which habit accelerates your growth most during your first 90 days as a Junior Full Stack Developer?',
        options: [
          'Taking clear architecture notes, opening small focused Pull Requests, and asking sharp questions after timeboxed investigation',
          'Waiting until day 80 to open one massive 4,000-line Pull Request',
          'Avoiding Code Reviews so nobody comments on your code',
          'Rewriting the entire company codebase from scratch on week one',
        ],
        explanation: 'Small PRs, documented learning, and collaborative feedback loops build trust and velocity fast.',
      },
    ],
  }),
};
