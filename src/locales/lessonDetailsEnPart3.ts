import type { LocalizedLessonDetail } from './lessonDetailsEn';
import { buildLocalizedLessonDetail } from './lessonDetailsEnPart1';

export const LESSON_DETAILS_EN_PART3: Record<string, LocalizedLessonDetail> = {
  'node-2': buildLocalizedLessonDetail({
    topic: 'REST API Design, Zod Input Validation & Error Handling',
    focus: 'Validate incoming REST payloads strictly with schema rules and return clean HTTP status codes (201 Created, 400 Bad Request) without leaking internal errors.',
    objectives: [
      'Design predictable REST endpoints using proper HTTP verbs and status codes (200, 201, 400, 404, 422)',
      'Validate every incoming request body on the server with Zod schemas before touching business logic',
      'Return consistent JSON error payloads without exposing stack traces to clients',
    ],
    theorySections: [
      {
        heading: 'Never Trust Client Payloads',
        body: 'Browser form validation improves user experience, but any attacker or script using curl or Postman can bypass the frontend completely. Every API route must validate incoming body, query, and parameter payloads on the server with a strict schema library like Zod before writing to the database.',
      },
      {
        heading: 'Semantic HTTP Status Codes & Unified Error Responses',
        body: 'Use 201 Created when a POST route inserts a new resource, 400 Bad Request or 422 Unprocessable Entity when validation fails, and 404 Not Found when an identifier does not exist. Always return structured JSON errors containing a message and field-level details.',
      },
    ],
    codeExampleTitle: 'Express POST handler with Zod schema validation',
    codeExampleExplanation: 'Uses schema.safeParse(req.body) to reject malformed payloads with HTTP 400 and proceed cleanly with typed data when valid.',
    steps: [
      ['Define the request schema', 'Declare required fields, types, and length or format rules before handling the request.'],
      ['Validate incoming data safely', 'Run safeParse on the payload and return 400 Bad Request with structured errors if invalid.'],
      ['Respond with 201 Created', 'Return the newly created resource along with HTTP status 201 when validation succeeds.'],
    ],
    hints: [
      'Validate required fields such as email and title before returning a success response.',
      'Return HTTP status 400 when validation fails and 201 when creating a new resource.',
      'Check that your validation function rejects missing or malformed payloads cleanly.',
    ],
    mistake: [
      'Relying only on HTML5 or React form validation without validating req.body on the server.',
      'Direct API calls via curl, Postman, or scripts bypass frontend UI checks and can insert corrupt data or crash the backend.',
      'Validate every endpoint payload at the server boundary with Zod safeParse and return HTTP 400/422 on failure.',
    ],
    independent: [
      'Build a strict payload validator for user registration',
      'Implement a validator function that checks email format, password length (>= 8), and returns structured field errors or HTTP 201 success metadata.',
      'Valid payloads pass with status 201 while invalid ones return status 400 and explicit field error messages.',
      'Separate validation checks clearly so every invalid field produces a readable error message.',
    ],
    practical: {
      title: 'Type-Safe Course Creation Endpoint with Zod',
      brief: 'Design and test a POST /api/courses route that validates incoming fields with Zod and returns consistent JSON responses.',
      steps: [
        'Define a Zod schema requiring title (min 3 chars), price (>= 0), and valid category.',
        'Return HTTP 400 with field-level Zod issues when safeParse fails.',
        'Return HTTP 201 with the newly created course object when valid.',
      ],
      deliverable: 'Express router with Zod validation middleware and structured error handling.',
    },
    quiz: [
      {
        id: 'q-node2-1',
        question: 'Which HTTP status code should a REST API return when the client sends an invalid request payload (e.g., missing required email)?',
        options: [
          '200 OK with an error string inside the body',
          '400 Bad Request (or 422 Unprocessable Entity)',
          '500 Internal Server Error',
          '301 Moved Permanently',
        ],
        explanation: '4xx status codes signal client-side errors; 400 Bad Request or 422 Unprocessable Entity tells the caller that input validation failed.',
      },
      {
        id: 'q-node2-2',
        question: 'Why must you still validate inputs on the Express backend with Zod even if your React form already validates them?',
        options: [
          'Anyone can bypass the frontend UI using curl, Postman, or automated scripts and send arbitrary payloads directly to the API',
          'React forms cannot validate strings or email addresses',
          'Zod automatically encrypts the PostgreSQL database',
          'Express refuses to parse JSON unless Zod is installed',
        ],
        explanation: 'Frontend validation is purely for UX; server-side validation is the mandatory security and data-integrity boundary.',
      },
      {
        id: 'q-node2-3',
        question: 'Which HTTP status code best indicates that a POST endpoint successfully created a brand-new resource?',
        options: [
          '201 Created',
          '204 No Content',
          '304 Not Modified',
          '403 Forbidden',
        ],
        explanation: 'HTTP 201 Created explicitly signals that the request succeeded and resulted in one or more new resources being created.',
      },
    ],
  }),

  'node-5': buildLocalizedLessonDetail({
    topic: 'Pagination, Filtering, Sorting (req.query) & CORS',
    focus: 'Build scalable REST collection endpoints supporting page/limit pagination, query filtering, sorting, and explicit CORS origin policies.',
    objectives: [
      'Implement page and limit pagination with metadata (total, totalPages, items) via req.query',
      'Apply safe filtering and whitelisted sorting parameters without exposing arbitrary columns',
      'Configure strict CORS policies and understand browser OPTIONS preflight requests',
    ],
    theorySections: [
      {
        heading: 'Why Collection Endpoints Must Paginate',
        body: 'Returning all 100,000 rows from a table in a single GET request spikes server RAM, saturates bandwidth, and freezes browser rendering. Always clamp page and limit query parameters (e.g., default limit 20, max 100) and return both the sliced data array and pagination metadata.',
      },
      {
        heading: 'How CORS & OPTIONS Preflight Requests Work',
        body: 'Cross-Origin Resource Sharing (CORS) is a browser security mechanism enforced via HTTP response headers from the server (Access-Control-Allow-Origin). Before sending non-simple cross-origin requests such as JSON POST with Authorization headers, browsers send an automatic OPTIONS preflight request.',
      },
    ],
    codeExampleTitle: 'Paginated & filtered Express collection endpoint',
    codeExampleExplanation: 'Parses numeric page and limit bounds safely, filters items, and returns a predictable pagination envelope.',
    steps: [
      ['Parse pagination bounds', 'Read page and limit from query inputs and clamp them to safe minimum and maximum values.'],
      ['Filter and slice items', 'Apply optional category or search filters before calculating total count and slicing the current page.'],
      ['Return metadata envelope', 'Include items, page, limit, total, and totalPages in the JSON response.'],
    ],
    hints: [
      'Clamp page to at least 1 and limit between 1 and 100 to prevent excessive memory usage.',
      'Calculate start index as (page - 1) * limit and slice the filtered array.',
      'Include total and totalPages alongside the current page items.',
    ],
    mistake: [
      'Using Access-Control-Allow-Origin: * alongside credentials: true or returning unbounded tables.',
      'Browsers reject wildcard origins when cookies or credentials are included, and unbounded queries crash production APIs under growth.',
      'Whitelist explicit frontend origins in CORS config and enforce a strict maximum limit per page.',
    ],
    independent: [
      'Implement a paginated product catalog query handler',
      'Write a pure query helper that accepts page, limit, category filter, and sort order, returning the exact slice plus pagination metadata.',
      'Correctly computes totalPages, handles out-of-range pages gracefully, and preserves deterministic sorting.',
      'Use Math.max(1, page) and Math.ceil(filtered.length / limit) to avoid edge-case bugs.',
    ],
    practical: {
      title: 'Scalable Products REST API with Pagination & CORS',
      brief: 'Extend an Express API with query-based filtering, whitelisted sorting, pagination metadata, and strict CORS headers.',
      steps: [
        'Parse and clamp req.query.page and req.query.limit safely.',
        'Add optional category filtering and whitelisted price sorting.',
        'Configure cors() middleware with an explicit origin allowlist.',
      ],
      deliverable: 'Production-ready paginated collection endpoint with CORS configuration.',
    },
    quiz: [
      {
        id: 'q-node5-1',
        question: 'Which HTTP method does a browser automatically send as a CORS Preflight check before a cross-origin JSON POST request with custom headers?',
        options: [
          'OPTIONS',
          'HEAD',
          'CONNECT',
          'TRACE',
        ],
        explanation: 'Browsers issue an OPTIONS preflight request to verify that the server explicitly allows the cross-origin method and headers.',
      },
      {
        id: 'q-node5-2',
        question: 'Why should a production GET /api/orders endpoint never return all 100,000 database rows in one response?',
        options: [
          'It exhausts server memory, slows database and network I/O, and degrades client performance; pagination keeps responses bounded',
          'JSON files cannot contain more than 1,000 array items',
          'HTTP GET requests are capped at 64 KB by the TCP specification',
          'Express automatically deletes rows above index 500',
        ],
        explanation: 'Bounded pagination protects database CPU, API memory, and client rendering latency as tables grow.',
      },
      {
        id: 'q-node5-3',
        question: 'Who actually enforces CORS restrictions based on the server’s Access-Control-Allow-* headers?',
        options: [
          'The web browser enforcing the Same-Origin Policy on behalf of the user',
          'The DNS resolver before opening a TCP socket',
          'The PostgreSQL database engine',
          'The user’s router firewall',
        ],
        explanation: 'Servers emit CORS headers, and web browsers enforce whether frontend JavaScript is permitted to read the cross-origin response.',
      },
    ],
  }),

  'node-4': buildLocalizedLessonDetail({
    topic: 'Built-in Node.js Modules: fs/promises, path, crypto & Streams',
    focus: 'Use Node.js standard library modules cleanly for non-blocking file operations, cross-platform paths, cryptographic hashing, and streaming large data.',
    objectives: [
      'Avoid blocking the Node.js Event Loop by using async fs/promises instead of synchronous file I/O',
      'Build OS-independent file paths with path.join and path.resolve',
      'Understand why Node.js Streams process large files in constant memory chunks',
    ],
    theorySections: [
      {
        heading: 'Non-Blocking I/O with fs/promises & path',
        body: 'Because Node.js handles concurrent HTTP requests on a single JavaScript thread, calling fs.readFileSync inside a route stalls every other connected user until the disk finishes reading. Always use fs/promises with async/await and build paths via path.join so code runs identically on Linux, macOS, and Windows.',
      },
      {
        heading: 'Constant-Memory Processing with Streams & Built-in crypto',
        body: 'Reading a 2 GB video or CSV file with readFile loads the entire file into RAM at once and triggers an Out-Of-Memory crash. Node.js Streams (createReadStream, pipe, pipeline) move data piece by piece in small buffers while keeping memory usage flat. Use node:crypto for randomUUID, SHA-256 digests, and timing-safe comparisons.',
      },
    ],
    codeExampleTitle: 'Safe cross-platform path resolution and async file helper',
    codeExampleExplanation: 'Combines path.join, crypto identifiers, and non-blocking async patterns without external npm dependencies.',
    steps: [
      ['Construct safe file paths', 'Join directory segments cleanly without hardcoding OS-specific slashes.'],
      ['Process data asynchronously', 'Avoid synchronous blocking I/O inside request handlers.'],
      ['Handle chunks or hashed identifiers', 'Use built-in crypto helpers and streaming patterns for scalable file workflows.'],
    ],
    hints: [
      'Prefer async fs/promises methods over *Sync variants in server code.',
      'Use path.join to avoid broken Windows vs Linux path separators.',
      'Verify that your helper produces the expected normalized path or output structure.',
    ],
    mistake: [
      'Calling fs.readFileSync or loading multi-gigabyte uploads fully into RAM on an Express server.',
      'Synchronous calls freeze the Event Loop for all concurrent users, while buffering huge files crashes the Node process with OOM.',
      'Use async fs/promises for small config files and Streams (pipeline) for large file transfers.',
    ],
    independent: [
      'Write a safe file path normalizer and upload naming helper',
      'Create a pure helper that sanitizes filenames, builds normalized storage paths, and prevents directory traversal (..).',
      'Rejects traversal attempts cleanly and returns safe, deterministic file paths.',
      'Strip or reject any segment containing ".." before joining path components.',
    ],
    practical: {
      title: 'Zero-Dependency Log Archiver with Node Standard Library',
      brief: 'Use fs/promises, path, crypto, and Streams to safely read, hash, and archive server log files.',
      steps: [
        'Build OS-safe source and destination paths using path.join.',
        'Stream large log files through a transform or copy pipeline without loading the whole file in RAM.',
        'Compute a SHA-256 integrity hash using node:crypto.',
      ],
      deliverable: 'Standalone Node.js utility built purely with built-in node:* modules.',
    },
    quiz: [
      {
        id: 'q-node4-1',
        question: 'Why should you avoid calling fs.readFileSync() inside an active Express HTTP request handler?',
        options: [
          'It blocks the single-threaded Event Loop so no other incoming requests can be processed until disk I/O finishes',
          'It cannot read UTF-8 text files',
          'It deletes the file immediately after reading',
          'It only works on macOS and fails on Linux',
        ],
        explanation: 'Synchronous I/O stalls the entire Node.js main thread, degrading throughput for all concurrent clients.',
      },
      {
        id: 'q-node4-2',
        question: 'What is the primary advantage of Node.js Streams when copying or transforming a 2 GB file?',
        options: [
          'Streams process the file piece by piece in small chunks, keeping RAM consumption low and constant',
          'Streams skip disk I/O completely and store files in DNS',
          'Streams automatically translate JavaScript into C++',
          'Streams compress every file to zero bytes',
        ],
        explanation: 'Streaming avoids buffering entire payloads into heap memory, preventing Out-Of-Memory crashes.',
      },
      {
        id: 'q-node4-3',
        question: 'Why is path.join("uploads", "avatars", fileName) safer than string concatenation with "/" or "\\"?',
        options: [
          'path.join automatically normalizes separators and redundant slashes across Linux, macOS, and Windows',
          'path.join encrypts the filename with AES-256',
          'String concatenation is forbidden in strict ES modules',
          'path.join creates the directories on disk automatically',
        ],
        explanation: 'Node’s path module handles OS-specific separators and cleans up duplicate slashes consistently.',
      },
    ],
  }),

  'node-3': buildLocalizedLessonDetail({
    topic: 'Layered Backend Architecture: Controllers, Services & Error Handler',
    focus: 'Separate HTTP transport logic (Controllers) from business rules (Services) and route failures cleanly into a centralized Express error middleware.',
    objectives: [
      'Separate Express applications into Routes, Controllers, Services, and Repositories',
      'Keep business logic decoupled from req/res so it can be reused and unit-tested directly',
      'Implement a centralized 4-argument Express error handler (err, req, res, next)',
    ],
    theorySections: [
      {
        heading: 'Controller-Service-Repository Separation',
        body: 'Putting SQL queries, password hashing, email sending, and res.json() inside one route callback creates unmaintainable spaghetti code. In a layered architecture, Controllers only parse HTTP inputs and send HTTP responses, Services own pure business rules, and Repositories encapsulate database access.',
      },
      {
        heading: 'Centralized Error Handling Middleware',
        body: 'Express identifies an error-handling middleware strictly by its 4-parameter signature: (err, req, res, next). Throwing custom AppError classes in Services and forwarding them via next(err) ensures every failure returns a uniform JSON structure with the right HTTP status code.',
      },
    ],
    codeExampleTitle: 'Decoupled Service class and Express Controller',
    codeExampleExplanation: 'Demonstrates clean separation where the Service throws domain errors and the Controller delegates HTTP serialization.',
    steps: [
      ['Create a domain Service function', 'Encapsulate validation and business calculations independently of req and res.'],
      ['Write a thin Controller', 'Extract parameters, call the Service, and forward errors cleanly.'],
      ['Add central error handling', 'Map domain AppError instances to consistent status codes and JSON payloads.'],
    ],
    hints: [
      'Keep HTTP status codes and res.json() inside the Controller or Error Handler, not inside the Service.',
      'Ensure the centralized error middleware accepts all four parameters: (err, req, res, next).',
      'Return a clean JSON error response without leaking raw stack traces in production.',
    ],
    mistake: [
      'Writing raw database queries and complex business conditionals directly inside Express route callbacks.',
      'Coupling business logic to req/res makes unit testing impossible without spinning up HTTP servers and causes duplicate code across routes.',
      'Extract business rules into pure Service modules and keep Controllers focused strictly on HTTP translation.',
    ],
    independent: [
      'Refactor a monolithic route into Service + Controller + AppError',
      'Split an order-creation flow into a pure OrderService (computing totals and validating stock) and a thin controller wrapper with custom error handling.',
      'OrderService can be tested directly without HTTP mocks while errors map cleanly to status codes.',
      'Define an AppError subclass with statusCode and message properties.',
    ],
    practical: {
      title: 'Layered Booking API with Central Error Middleware',
      brief: 'Organize an Express backend into routes, controllers, services, and a unified AppError middleware.',
      instructions: 'Split a sample Express endpoint into a clean Controller, a testable Service layer, and a 4-argument centralized error handler returning standardized JSON errors.',
      steps: [
        'Extract domain validation and state rules into a standalone Service module.',
        'Refactor the Express Controller to parse inputs, invoke the Service, and return JSON.',
        'Register a 4-parameter (err, req, res, next) middleware at the end of the Express pipeline.',
      ],
      deliverable: 'Cleanly layered Express architecture ready for unit testing and growth.',
    },
    quiz: [
      {
        id: 'q-node3-1',
        question: 'Why should database queries and core business rules live in a Service or Repository layer rather than directly inside Express route handlers?',
        options: [
          'It decouples business logic from HTTP req/res, making logic easy to reuse across endpoints and fast to unit test',
          'Express does not allow async/await inside route callbacks',
          'Node.js refuses to import database clients inside route files',
          'Controllers run in the browser while Services run on the server',
        ],
        explanation: 'Separating concerns keeps route handlers readable and lets you unit-test business rules without HTTP overhead.',
      },
      {
        id: 'q-node3-2',
        question: 'What exact parameter signature must an Express middleware have to act as a centralized Error Handler?',
        options: [
          '4 arguments: (err, req, res, next)',
          '2 arguments: (err, res)',
          '3 arguments: (req, res, next)',
          '1 argument: (err)',
        ],
        explanation: 'Express inspects function.length and only invokes middleware with 4 parameters as error-handling middleware.',
      },
      {
        id: 'q-node3-3',
        question: 'What is the primary responsibility of a Controller in a Controller-Service-Repository backend?',
        options: [
          'Reading HTTP request inputs (params, query, body), calling the Service, and formatting the HTTP response',
          'Managing low-level PostgreSQL TCP connection pools directly',
          'Compiling frontend React JSX components',
          'Configuring DNS records and TLS certificates',
        ],
        explanation: 'Controllers act solely as the HTTP transport adapter between Express and your domain services.',
      },
    ],
  }),

  'node-6': buildLocalizedLessonDetail({
    topic: 'Production Backend: Structured Logging, Healthchecks & Graceful Shutdown',
    focus: 'Harden a Node.js server for production with startup ENV validation, JSON structured logs, /health readiness endpoints, and SIGTERM graceful shutdown.',
    objectives: [
      'Validate required environment variables at startup so misconfigured servers fail fast',
      'Emit machine-parseable JSON structured logs instead of ad-hoc console.log strings',
      'Implement /health probes and SIGTERM graceful shutdown to drop zero active requests during deploys',
    ],
    theorySections: [
      {
        heading: 'Fail-Fast ENV Validation & Structured JSON Logging',
        body: 'A server missing DATABASE_URL or JWT_SECRET should refuse to start immediately with a clear error rather than crashing hours later when a user logs in. In production, structured JSON loggers like Pino or Winston attach timestamps, log levels, request IDs, and latency fields that observability tools can index and alert on.',
      },
      {
        heading: 'Healthchecks & Graceful Shutdown (SIGTERM)',
        body: 'Container orchestrators and load balancers poll GET /health to verify a process is ready to serve traffic. During zero-downtime deployments, the platform sends SIGTERM; listening for SIGTERM lets the server stop accepting new connections, finish in-flight HTTP requests, close database pools cleanly, and exit.',
      },
    ],
    codeExampleTitle: 'Healthcheck route and SIGTERM graceful shutdown handler',
    codeExampleExplanation: 'Drains active HTTP requests and closes resources cleanly before exiting the Node.js process.',
    steps: [
      ['Validate configuration on boot', 'Check required environment variables and throw immediately if any are missing.'],
      ['Expose a /health endpoint', 'Return HTTP 200 with uptime and dependency status metadata.'],
      ['Handle SIGTERM gracefully', 'Stop accepting new connections and close open database pools before process exit.'],
    ],
    hints: [
      'Return structured JSON objects with level, timestamp, and message fields for production logs.',
      'Expose a GET /health response containing status: "ok" and process uptime.',
      'Wire a shutdown handler that closes the HTTP server before exiting on SIGTERM.',
    ],
    mistake: [
      'Killing a Node.js server abruptly during deployment without handling SIGTERM or closing database pools.',
      'In-flight checkout or write requests get severed mid-transaction, causing 502 Bad Gateway errors and leaked DB connections.',
      'Register SIGTERM and SIGINT handlers that call server.close() and cleanly disconnect your database client.',
    ],
    independent: [
      'Build a fail-fast ENV validator and structured logger helper',
      'Write a startup validator that verifies required keys and a JSON log formatter emitting level, timestamp, and context metadata.',
      'Missing keys throw a clear descriptive error; valid config produces clean JSON log entries.',
      'Use JSON.stringify with an ISO timestamp (new Date().toISOString()) for every log record.',
    ],
    practical: {
      title: 'Production Readiness Checklist for Express APIs',
      brief: 'Add startup ENV validation, JSON logging, GET /health probe, and SIGTERM shutdown to an Express server.',
      steps: [
        'Validate PORT, NODE_ENV, and DATABASE_URL with Zod before calling app.listen.',
        'Add GET /health returning status, uptime, and timestamp.',
        'Attach process.on("SIGTERM") to drain HTTP requests and close connections cleanly.',
      ],
      deliverable: 'Hardened Express bootstrap ready for Docker, Kubernetes, or VPS deployment.',
    },
    quiz: [
      {
        id: 'q-node6-1',
        question: 'Which POSIX signal do Docker, Kubernetes, and PM2 send to tell a Node.js server to perform a Graceful Shutdown?',
        options: [
          'SIGTERM',
          'SIGWINCH',
          'SIGCONT',
          'SIGCHLD',
        ],
        explanation: 'SIGTERM requests a polite shutdown so the process can finish active HTTP requests and close database pools before exiting.',
      },
      {
        id: 'q-node6-2',
        question: 'What is the main purpose of exposing a lightweight GET /health endpoint on a production backend?',
        options: [
          'Allows load balancers and orchestrators to automatically verify whether the service is alive and ready for traffic',
          'Automatically repairs corrupted SQL tables',
          'Increases browser JavaScript execution speed',
          'Replaces HTTPS SSL certificates',
        ],
        explanation: 'Healthcheck endpoints power automated rollouts, container restarts, and zero-downtime traffic routing.',
      },
      {
        id: 'q-node6-3',
        question: 'Why do production teams prefer structured JSON logging (Pino, Winston) over plain console.log() strings?',
        options: [
          'JSON logs include consistent metadata (level, timestamp, requestId) that log aggregators can search, filter, and alert on automatically',
          'console.log does not work on Linux servers',
          'JSON logs are automatically hidden from server administrators',
          'Pino eliminates the need for error handling middleware',
        ],
        explanation: 'Structured JSON logs turn noisy terminal text into queryable telemetry for rapid incident debugging.',
      },
    ],
  }),

  'db-3': buildLocalizedLessonDetail({
    topic: 'Mutating Data (INSERT, UPDATE, DELETE) & Integrity Constraints',
    focus: 'Write safe SQL mutations with RETURNING, enforce schema constraints (NOT NULL, UNIQUE, CHECK), and prevent SQL Injection with parameterized queries.',
    objectives: [
      'Write safe INSERT, UPDATE, and DELETE statements with mandatory WHERE filters and RETURNING clauses',
      'Protect data integrity at the database level using NOT NULL, UNIQUE, CHECK, and ON DELETE rules',
      'Prevent SQL Injection permanently by using parameterized queries ($1, $2) instead of string interpolation',
    ],
    theorySections: [
      {
        heading: 'Safe Mutations & Database-Level Constraints',
        body: 'An UPDATE or DELETE statement missing a WHERE clause mutates or wipes every row in the entire table. PostgreSQL constraints — NOT NULL, UNIQUE, CHECK (price >= 0), and FOREIGN KEY with ON DELETE CASCADE or RESTRICT — guarantee invalid data can never slip into your tables regardless of which application writes to them.',
      },
      {
        heading: 'Parameterized Queries Prevent SQL Injection',
        body: 'Never concatenate user input into an SQL string (`WHERE email = \'${email}\'`). Using parameterized placeholders (`WHERE email = $1`) separates SQL command syntax from untrusted values so database drivers treat user input strictly as literal data.',
      },
    ],
    codeExampleTitle: 'Safe parameterized INSERT and UPDATE with RETURNING',
    codeExampleExplanation: 'Uses $1/$2 placeholders and RETURNING id, updated_at to perform atomic, injection-proof mutations.',
    steps: [
      ['Define table constraints', 'Add NOT NULL, UNIQUE, and CHECK constraints to enforce valid values.'],
      ['Write targeted UPDATE/DELETE', 'Always pair mutations with an explicit WHERE primary-key filter.'],
      ['Use parameterized placeholders', 'Pass untrusted values as query parameters ($1, $2) instead of template interpolation.'],
    ],
    hints: [
      'Always include a WHERE clause when writing UPDATE or DELETE statements.',
      'Use UNIQUE on columns like email to prevent duplicate accounts at the database layer.',
      'Use parameterized placeholders ($1, $2) instead of interpolating variables into SQL strings.',
    ],
    mistake: [
      'Running an UPDATE or DELETE query without a WHERE clause, or concatenating user strings directly into SQL.',
      'Omitting WHERE overwrites or erases the entire table, while string interpolation opens critical SQL Injection vulnerabilities.',
      'Always double-check WHERE conditions (test with SELECT first) and pass all user inputs as parameterized arguments.',
    ],
    independent: [
      'Write a parameterized SQL update helper with validation',
      'Build a safe SQL statement builder that uses $1/$2 placeholders and rejects any UPDATE or DELETE missing an explicit WHERE clause.',
      'Produces valid parameterized SQL and prevents accidental full-table mutations.',
      'Assert that the generated query includes both WHERE and numbered placeholders.',
    ],
    practical: {
      title: 'Hardened Users Table & Safe CRUD SQL Queries',
      brief: 'Create a PostgreSQL users table with constraints and write parameterized INSERT, UPDATE, and DELETE queries.',
      steps: [
        'Add PRIMARY KEY, NOT NULL, UNIQUE(email), and CHECK constraints to the table DDL.',
        'Write a parameterized INSERT ... RETURNING statement.',
        'Write a targeted UPDATE ... WHERE id = $1 RETURNING * statement.',
      ],
      deliverable: 'Injection-safe SQL schema and CRUD query set ready for PostgreSQL.',
    },
    quiz: [
      {
        id: 'q-db3-1',
        question: 'What happens if you execute UPDATE users SET role = \'admin\' without a WHERE clause?',
        options: [
          'Every single row in the users table is updated to role = \'admin\'',
          'PostgreSQL updates only the first row in the table',
          'PostgreSQL automatically rolls back the statement as a syntax error',
          'Nothing changes unless RETURNING is added',
        ],
        explanation: 'Without a WHERE filter, UPDATE applies to every row in the target table — a classic production incident.',
      },
      {
        id: 'q-db3-2',
        question: 'Which SQL column constraint guarantees that PostgreSQL will reject inserting two users with the exact same email address?',
        options: [
          'UNIQUE',
          'DEFAULT',
          'ORDER BY',
          'COALESCE',
        ],
        explanation: 'A UNIQUE constraint creates a unique index and enforces uniqueness atomically even under concurrent signups.',
      },
      {
        id: 'q-db3-3',
        question: 'How do parameterized queries ($1, $2) neutralize SQL Injection attacks?',
        options: [
          'The database parses the SQL structure separately from parameter values, treating user input strictly as data rather than executable SQL',
          'They encrypt the SQL table with bcrypt before every SELECT',
          'They strip all spaces and punctuation from every user name',
          'They disable DELETE queries across the entire server',
        ],
        explanation: 'Separating query structure from bound parameters makes it impossible for input data to alter SQL syntax.',
      },
    ],
  }),

  'db-4': buildLocalizedLessonDetail({
    topic: 'SQL Aggregations (COUNT, SUM, AVG), GROUP BY, HAVING & JOINs',
    focus: 'Compute analytics directly in PostgreSQL using aggregate functions, GROUP BY / HAVING clauses, and accurate INNER vs LEFT JOIN semantics.',
    objectives: [
      'Aggregate rows accurately using COUNT(*), SUM(), AVG(), MIN(), and MAX()',
      'Distinguish clearly between WHERE (row filter before grouping) and HAVING (group filter after GROUP BY)',
      'Choose INNER JOIN vs LEFT JOIN deliberately so rows without matches are included when needed',
    ],
    theorySections: [
      {
        heading: 'WHERE vs HAVING in Analytical Queries',
        body: 'SQL evaluates WHERE first to filter individual rows before grouping begins. Next, GROUP BY collapses rows into buckets, aggregate functions compute per-group totals, and HAVING filters the resulting groups (for example, `HAVING COUNT(*) >= 5` to find active categories).',
      },
      {
        heading: 'INNER JOIN vs LEFT JOIN',
        body: 'INNER JOIN returns only rows that have matching keys in both tables — great when every order must belong to a user, but dangerous when you want to list all users including those with zero orders. Use LEFT JOIN when you must preserve all rows from the left table even when no matching right-hand records exist.',
      },
    ],
    codeExampleTitle: 'Revenue analytics query using LEFT JOIN, GROUP BY, and HAVING',
    codeExampleExplanation: 'Joins courses with enrollments, counts signups per course, and filters high-performing groups with HAVING.',
    steps: [
      ['Join related tables properly', 'Choose INNER JOIN or LEFT JOIN depending on whether unmatched left rows should remain.'],
      ['Group and aggregate metrics', 'Apply GROUP BY on non-aggregated columns and compute COUNT(*) or SUM().'],
      ['Filter aggregated groups', 'Use HAVING for aggregate thresholds and ORDER BY for clean reporting.'],
    ],
    hints: [
      'Remember: WHERE filters individual rows before GROUP BY; HAVING filters grouped aggregates after GROUP BY.',
      'Use LEFT JOIN when you want to retain rows from the primary table that have 0 matching child records.',
      'Use COUNT(*) or SUM(amount) alongside GROUP BY to compute summary metrics.',
    ],
    mistake: [
      'Using an aggregate function like COUNT(*) inside a WHERE clause or using INNER JOIN when you need zero-count rows.',
      'SQL rejects aggregates in WHERE because groups do not exist yet, and INNER JOIN silently drops rows with zero related records.',
      'Filter raw rows in WHERE, group with GROUP BY, filter aggregates in HAVING, and use LEFT JOIN to keep unmatched rows.',
    ],
    independent: [
      'Write a sales-by-category analytical SQL query',
      'Compose an SQL report joining categories and orders via LEFT JOIN, computing order count and revenue, and filtering categories above a threshold.',
      'Returns accurate per-category totals without losing empty categories when unfiltered.',
      'Use COALESCE(SUM(o.total), 0) to display 0 instead of NULL for categories with no orders.',
    ],
    practical: {
      title: 'SaaS Revenue & Engagement SQL Analytics Dashboard',
      brief: 'Write PostgreSQL analytical queries powering dashboard KPIs with JOINs, GROUP BY, and HAVING.',
      steps: [
        'Write a LEFT JOIN query listing all courses alongside their enrollment count.',
        'Compute total revenue per customer using SUM() and GROUP BY.',
        'Filter VIP customers with HAVING SUM(amount) > 500.',
      ],
      deliverable: 'Set of verified analytical SQL queries for real-world reporting.',
    },
    quiz: [
      {
        id: 'q-db4-1',
        question: 'What is the key difference between WHERE and HAVING in an SQL query?',
        options: [
          'WHERE filters individual rows before grouping; HAVING filters aggregated groups after GROUP BY',
          'HAVING is faster than WHERE for primary key lookups',
          'WHERE only works with numbers while HAVING only works with text',
          'There is no difference; HAVING is an alias for WHERE',
        ],
        explanation: 'SQL executes WHERE before GROUP BY and applies HAVING afterward on aggregated group metrics.',
      },
      {
        id: 'q-db4-2',
        question: 'When should you use LEFT JOIN instead of INNER JOIN?',
        options: [
          'When you want to keep all rows from the left table even if they have no matching rows in the right table',
          'When you want to delete unmatched rows automatically',
          'When both tables have identical column names',
          'When you only need the first 10 rows',
        ],
        explanation: 'LEFT JOIN preserves unmatched rows from the left table with NULLs on the right, whereas INNER JOIN drops them.',
      },
      {
        id: 'q-db4-3',
        question: 'Which SQL aggregate function counts the total number of rows in each group?',
        options: [
          'COUNT(*)',
          'TOTAL()',
          'LENGTH()',
          'ROWS()',
        ],
        explanation: 'COUNT(*) counts every row belonging to the result set or GROUP BY bucket.',
      },
    ],
  }),

  'db-5': buildLocalizedLessonDetail({
    topic: 'Many-to-Many (N:M) Relationships & ACID Transactions',
    focus: 'Model N:M relationships with junction tables and protect multi-step database writes using atomic ACID transactions (BEGIN, COMMIT, ROLLBACK).',
    objectives: [
      'Design N:M relationships cleanly using a Junction Table with foreign keys and a composite primary key',
      'Explain ACID guarantees (Atomicity, Consistency, Isolation, Durability) in practical terms',
      'Wrap multi-step balance or order mutations in BEGIN / COMMIT / ROLLBACK transactions',
    ],
    theorySections: [
      {
        heading: 'Junction Tables for Many-to-Many (N:M) Data',
        body: 'When a student can enroll in many courses and a course has many students, you cannot store comma-separated IDs inside a single column. Instead, create a dedicated Junction Table (e.g., enrollments) holding `user_id` and `course_id` foreign keys plus a composite primary key `(user_id, course_id)` to prevent duplicate enrollments.',
      },
      {
        heading: 'ACID Transactions: All-or-Nothing Execution',
        body: 'Transferring $100 between two accounts requires debiting Account A and crediting Account B. If the server crashes between those two statements, money vanishes. Wrapping both queries inside `BEGIN ... COMMIT` guarantees Atomicity: either every statement succeeds permanently, or `ROLLBACK` restores the exact previous state.',
      },
    ],
    codeExampleTitle: 'Atomic money transfer wrapped in BEGIN / COMMIT / ROLLBACK',
    codeExampleExplanation: 'Debits one account and credits another inside a single atomic transaction so partial failure never corrupts balances.',
    steps: [
      ['Start an explicit transaction', 'Open a transaction block with BEGIN before executing related writes.'],
      ['Execute dependent mutations', 'Perform all required updates or inserts while validating preconditions.'],
      ['Commit or rollback cleanly', 'Call COMMIT on success or ROLLBACK immediately inside the error handler.'],
    ],
    hints: [
      'Use BEGIN before multi-step mutations, COMMIT when all steps pass, and ROLLBACK on any failure.',
      'Model N:M relationships with a third junction table referencing both parent tables.',
      'Verify that insufficient balance or mid-flow errors trigger a full rollback.',
    ],
    mistake: [
      'Running two dependent financial or inventory UPDATE statements as separate auto-committed queries.',
      'A crash, timeout, or constraint error on the second query leaves the database permanently inconsistent.',
      'Wrap every multi-step state transition inside a single database transaction with explicit ROLLBACK on error.',
    ],
    independent: [
      'Simulate an atomic bank transfer with rollback safety',
      'Implement a transactional transfer helper that debits a sender, credits a receiver, and rolls back completely if funds are insufficient or the receiver is invalid.',
      'Balances remain completely unchanged whenever any step fails, and update atomically when valid.',
      'Snapshot balances before applying changes so a thrown error restores the prior state cleanly.',
    ],
    practical: {
      title: 'Course Enrollments N:M Schema & Atomic Checkout Transaction',
      brief: 'Create an enrollments junction table and an atomic SQL transaction for purchasing course access.',
      steps: [
        'Define an enrollments table with user_id, course_id, and PRIMARY KEY (user_id, course_id).',
        'Write a BEGIN / COMMIT transaction that creates an order and inserts the enrollment.',
        'Verify that ROLLBACK reverts the order if the enrollment insert fails.',
      ],
      deliverable: 'Normalized N:M schema and ACID transaction script.',
    },
    quiz: [
      {
        id: 'q-db5-1',
        question: 'What does Atomicity (the "A" in ACID) guarantee for a database transaction?',
        options: [
          'All-or-nothing execution: either every statement in the transaction succeeds and commits, or all changes are rolled back',
          'Every table must contain exactly one column',
          'Queries automatically run on multiple continents simultaneously',
          'Rows are permanently immutable and can never be updated',
        ],
        explanation: 'Atomicity ensures partial failures never leave a database in a half-updated, corrupted state.',
      },
      {
        id: 'q-db5-2',
        question: 'How is a Many-to-Many (N:M) relationship properly modeled in a relational SQL database like PostgreSQL?',
        options: [
          'With a dedicated Junction Table holding foreign keys to both parent tables',
          'By storing comma-separated IDs inside a VARCHAR column',
          'By duplicating the entire parent table for each relationship',
          'By disabling primary keys on both tables',
        ],
        explanation: 'A junction table preserves normalization, enables fast indexed JOINs, and enforces referential integrity.',
      },
      {
        id: 'q-db5-3',
        question: 'What does executing ROLLBACK inside an open SQL transaction do?',
        options: [
          'Undoes every change made since BEGIN, restoring the database to its exact prior state',
          'Deletes the entire PostgreSQL schema permanently',
          'Saves partial changes to a temporary CSV file',
          'Restarts the Node.js application server',
        ],
        explanation: 'ROLLBACK aborts the active transaction and discards all uncommitted writes cleanly.',
      },
    ],
  }),

  'db-2': buildLocalizedLessonDetail({
    topic: 'Prisma ORM: Schema Modeling, Migrations & Type-Safe Client',
    focus: 'Model relational entities in schema.prisma, evolve schemas safely with Prisma migrations, and run fully typed queries with Prisma Client.',
    objectives: [
      'Define models, relations, primary keys, and defaults cleanly in schema.prisma',
      'Understand the workflow between prisma migrate dev and prisma generate',
      'Write type-safe CRUD and relational include queries using Prisma Client',
    ],
    theorySections: [
      {
        heading: 'Declarative Schema, Pinned Prisma 7 & migrate dev vs migrate deploy',
        body: 'In Prisma ORM (pinned consistently in `package.json`, e.g. `prisma@7.0.0` and `@prisma/client@7.0.0`), `schema.prisma` is the single source of truth for tables, columns, indexes, and relations. Use `npx prisma migrate dev --name init` strictly in **local development** (it diffs the schema, generates a new SQL migration file under `prisma/migrations`, and may reset a dev database if needed). On **staging and production (CI/CD)**, NEVER run `migrate dev` — always run `npx prisma migrate deploy`, which applies committed pending migrations without interactive prompts. Review each SQL migration because it can change or drop data.',
      },
      {
        heading: 'Explicit Type-Safe Client Generation (npx prisma generate in Prisma 7)',
        body: 'In Prisma 7, `prisma migrate dev` no longer runs client code generation — always run `npx prisma generate` explicitly after any change to `schema.prisma` (and in CI build pipelines before `tsc`). `npx prisma generate` compiles fresh TypeScript interfaces tailored to your exact schema so typos in column names or relations fail at compile time before reaching PostgreSQL.',
      },
    ],
    codeExampleTitle: 'Prisma schema model with 1:N relation and typed query',
    codeExampleExplanation: 'Defines User and Post models with @id, @unique, @default, and @relation, then runs npx prisma migrate dev && npx prisma generate.',
    steps: [
      ['Define the schema and connection configuration', 'Use Node 22.12+ or 24, pin Prisma and its PostgreSQL adapter at 7.0.0, define the models, and load DATABASE_URL in prisma.config.ts.'],
      ['Run migrate dev and explicit prisma generate', 'Apply local schema updates via npx prisma migrate dev, run npx prisma generate explicitly, and use npx prisma migrate deploy in production.'],
      ['Query with Prisma Client', 'Create PrismaClient using PrismaPg, run the smoke query and disconnect.'],
    ],
    hints: [
      'Use @id @default(cuid()) or @default(autoincrement()) for model primary keys.',
      'Mark foreign key relations cleanly using @relation(fields: [...], references: [id]).',
      'Use Prisma include or select to fetch related records in a single structured query.',
    ],
    mistake: [
      'Editing schema.prisma without running prisma generate or manually altering production tables outside migrations.',
      'Skipping prisma generate leaves TypeScript types stale, while manual table edits create migration drift and broken deploys.',
      'Always evolve schemas via prisma migrate dev in development and prisma migrate deploy in CI/CD.',
    ],
    independent: [
      'Model a Course and Lesson schema in Prisma',
      'Write a Prisma schema modeling Course (1:N) Lesson with unique slugs, timestamps, and cascade delete behavior.',
      'Schema includes valid primary keys, foreign key relation attributes, and clear defaults.',
      'Add onDelete: Cascade inside @relation so deleting a course cleans up orphaned lessons.',
    ],
    practical: {
      title: 'Prisma Schema & Typed Repository Layer',
      brief: 'Model User, Course, and Enrollment tables in schema.prisma and implement typed Prisma queries.',
      instructions: 'Define relational Prisma models with proper primary keys, unique constraints, and relations, then write typed create and findMany queries using Prisma Client.',
      steps: [
        'Model User, Course, and Enrollment in schema.prisma with @unique and @relation.',
        'Generate the SQL migration using npx prisma migrate dev.',
        'Write a typed repository helper querying courses with their enrolled users.',
      ],
      deliverable: 'Versioned Prisma schema, migration workflow, and type-safe data access layer.',
    },
    quiz: [
      {
        id: 'q-db2-1',
        question: 'Which Prisma CLI command creates a new SQL migration file and applies it to your local development database?',
        options: [
          'npx prisma migrate dev',
          'npx prisma format',
          'npx prisma studio',
          'npx prisma version',
        ],
        explanation: 'prisma migrate dev creates and applies a migration in development. In Prisma 7, run prisma generate separately to update the client.',
      },
      {
        id: 'q-db2-2',
        question: 'Which command regenerates the TypeScript Prisma Client code after you change schema.prisma?',
        options: [
          'npx prisma generate',
          'npx prisma reset',
          'npx prisma init',
          'npx prisma validate-only',
        ],
        explanation: 'prisma generate writes the client to the output path set on the prisma-client generator. The example uses generated/prisma.',
      },
      {
        id: 'q-db2-3',
        question: 'Which Prisma attribute automatically assigns a unique ID value when inserting a new record?',
        options: [
          '@default(autoincrement()) or @default(cuid()) / @default(uuid())',
          '@map("auto")',
          '@ignore',
          '@updatedAt',
        ],
        explanation: 'Default ID generators populate primary keys automatically on every create() call.',
      },
    ],
  }),

  'db-6': buildLocalizedLessonDetail({
    topic: 'Database Performance: B-Tree Indexes, EXPLAIN ANALYZE & N+1 Queries',
    focus: 'Diagnose slow queries with EXPLAIN ANALYZE, add targeted B-Tree indexes, and eliminate N+1 query bottlenecks with eager JOINs or Prisma include.',
    objectives: [
      'Understand how B-Tree indexes turn O(N) Sequential Scans into O(log N) Index Scans',
      'Recognize the trade-off: indexes accelerate reads but add overhead to INSERT/UPDATE/DELETE and storage',
      'Identify and eliminate the N+1 Query Problem using SQL JOINs or Prisma include',
    ],
    theorySections: [
      {
        heading: 'How B-Tree Indexes & EXPLAIN ANALYZE Work',
        body: 'Without an index on `orders.user_id`, PostgreSQL performs a Sequential Scan reading every single row on disk. Adding a B-Tree index lets PostgreSQL jump straight to matching rows in milliseconds. Run `EXPLAIN ANALYZE` on slow queries to inspect whether the planner uses an Index Scan or a full Seq Scan.',
      },
      {
        heading: 'Fixing the N+1 Query Problem',
        body: 'Fetching 50 blog posts in 1 query and then running a `for` loop that issues 50 separate queries to load each post’s author triggers 51 database round-trips (the N+1 problem). Replace per-row loops with a single SQL JOIN, a `WHERE id = ANY($1)` batch query, or Prisma `include: { author: true }`.',
      },
    ],
    codeExampleTitle: 'Replacing an N+1 loop with eager loading and indexed lookup',
    codeExampleExplanation: 'Collapses N+1 sequential queries into a single batch join or Prisma include statement.',
    steps: [
      ['Spot N+1 database loops', 'Look for await database calls placed directly inside for/map loops.'],
      ['Batch or JOIN related records', 'Fetch parent and child records together in 1–2 queries using JOIN or Prisma include.'],
      ['Add targeted B-Tree indexes', 'Index frequently filtered foreign keys and WHERE columns without over-indexing every column.'],
    ],
    hints: [
      'Avoid executing a separate query per item inside a loop (N+1 problem).',
      'Use JOIN, batch IN (...) lookups, or Prisma include to fetch related entities eagerly.',
      'Add B-Tree indexes selectively on high-cardinality filter/join columns because every index slows down writes.',
    ],
    mistake: [
      'Fetching a list of items and querying each item’s relations inside a loop, or blindly indexing every column in a table.',
      'N+1 queries collapse latency under load, while excessive indexes inflate disk usage and slow down INSERT/UPDATE throughput.',
      'Measure real queries with EXPLAIN ANALYZE, index hot filter/join keys, and eager-load relations.',
    ],
    independent: [
      'Optimize an N+1 data loader into a single batch lookup',
      'Refactor a slow function that queries authors one-by-one inside a loop into a single O(1) Map-indexed batch join.',
      'Reduces query count from N+1 to 2 constant calls while producing identical combined objects.',
      'Collect unique authorIds first, fetch them once, and index them in a Map by id.',
    ],
    practical: {
      title: 'SQL Performance Audit: Indexes & N+1 Elimination',
      brief: 'Profile a slow endpoint, add the missing B-Tree index, and eliminate its N+1 query loop.',
      steps: [
        'Inspect a slow query plan with EXPLAIN ANALYZE to detect a Seq Scan.',
        'Create a targeted CREATE INDEX on the foreign key / filter column.',
        'Replace a looped relational query with Prisma include or an SQL JOIN.',
      ],
      deliverable: 'Benchmarked query optimization report with index DDL and refactored repository code.',
    },
    quiz: [
      {
        id: 'q-db6-1',
        question: 'What is the N+1 Query Problem in backend applications?',
        options: [
          'Executing 1 query to fetch N parent records and then running N additional queries inside a loop to load each record’s relation',
          'Having more than 1 database server in a cluster',
          'Returning N+1 columns from a SELECT statement',
          'Creating an index on a numeric ID column',
        ],
        explanation: 'N+1 multiplies network round-trips linearly with result size and is one of the top causes of slow APIs.',
      },
      {
        id: 'q-db6-2',
        question: 'Why shouldn’t you blindly create a B-Tree index on every single column of a write-heavy table?',
        options: [
          'Every index must be updated on INSERT, UPDATE, and DELETE operations and consumes extra RAM and disk space',
          'PostgreSQL allows at most one index per database',
          'Indexes make SELECT queries slower on large tables',
          'Indexes disable ACID transactions',
        ],
        explanation: 'Indexes speed up reads at the cost of write amplification and storage overhead, so index purposefully.',
      },
      {
        id: 'q-db6-3',
        question: 'How do you typically eliminate an N+1 query when fetching posts with their authors in Prisma ORM or SQL?',
        options: [
          'Use Prisma include: { author: true } or an explicit SQL JOIN / batch IN query to fetch relations eagerly',
          'Add setTimeout delays inside the for loop',
          'Remove all foreign keys from the schema',
          'Convert all tables to plain text files',
        ],
        explanation: 'Eager loading fetches the related rows in a single JOIN or batched query instead of per-row round-trips.',
      },
    ],
  }),

  'sec-1': buildLocalizedLessonDetail({
    topic: 'Authentication: bcrypt Password Hashing & JWT Architecture',
    focus: 'Hash passwords with one-way salted bcrypt, understand JWT Header.Payload.Signature anatomy, and choose the right token storage model for your architecture.',
    objectives: [
      'Explain why passwords must use slow, salted one-way hashing (bcrypt/argon2) instead of reversible encryption',
      'Inspect JWT structure (Header.Payload.Signature) and recognize that payloads are Base64Url-encoded, not encrypted',
      'Compare HttpOnly cookies vs in-memory/mobile token storage models without dogmatic one-size-fits-all assumptions',
    ],
    theorySections: [
      {
        heading: 'Salted One-Way Password Hashing (bcrypt / Argon2)',
        body: 'Never store plaintext passwords or reversible AES-encrypted passwords in your database. If a database backup leaks, an attacker with the encryption key decrypts every account. Slow, salted one-way password hashes like bcrypt or Argon2 produce a unique hash per user and make offline brute-force cracking prohibitively expensive.',
      },
      {
        heading: 'JWT Structure & Storage Trade-Offs',
        body: 'A JSON Web Token has three dot-separated Base64Url parts: `Header.Payload.Signature`. The signature proves integrity (nobody tampered with claims), but anyone can decode the Payload — so never put passwords or secrets inside JWT claims. For classic browser web apps, HttpOnly + SameSite cookies defend tokens against XSS exfiltration; for native mobile apps or service-to-service APIs, OS secure keychains or short-lived in-memory Bearer tokens are appropriate architectural models.',
      },
    ],
    codeExampleTitle: 'Password verification and signed JWT payload structure',
    codeExampleExplanation: 'Illustrates safe password hashing workflow and minimal non-sensitive JWT claims.',
    steps: [
      ['Hash passwords with salt', 'Use bcrypt with an appropriate cost factor (e.g., 10–12) on registration.'],
      ['Keep JWT payloads minimal', 'Store only non-sensitive identifiers like sub (userId) and role — never secrets.'],
      ['Select secure token transport', 'Use HttpOnly cookies for browser apps or secure native storage for mobile/API clients.'],
    ],
    hints: [
      'Never store plaintext passwords — always hash with bcrypt or Argon2.',
      'JWT payloads are Base64Url-encoded (readable by anyone), never encrypted by default.',
      'For browser apps, HttpOnly cookies protect session tokens from XSS JavaScript theft.',
      'Verify that your auth helper rejects weak/empty passwords and avoids leaking sensitive claims.',
    ],
    mistake: [
      'Putting sensitive secrets inside a JWT payload or storing long-lived auth tokens in localStorage on XSS-exposed pages.',
      'Anyone can base64-decode JWT claims in seconds, and any XSS script can exfiltrate localStorage tokens.',
      'Keep JWT claims minimal (sub, role, exp) and prefer HttpOnly cookies for browser sessions or short-lived memory tokens.',
    ],
    independent: [
      'Build a JWT claim validator and safe auth payload builder',
      'Write a helper that constructs minimal JWT claims (sub, role, exp) while rejecting sensitive keys such as password or secret.',
      'Clean claims pass validation with an expiration timestamp; forbidden sensitive fields are rejected.',
      'Check Object.keys(payload) against a forbidden list and attach a short expiration window.',
    ],
    practical: {
      title: 'Secure Login & Registration Service with bcrypt + JWT',
      brief: 'Implement registration and login flows with salted password hashing and safe JWT issuance.',
      steps: [
        'Hash user passwords on signup with bcrypt (cost 12) and verify via bcrypt.compare on login.',
        'Sign short-lived JWTs containing only sub and role claims.',
        'Deliver tokens via HttpOnly, Secure, SameSite cookies for web clients.',
      ],
      deliverable: 'Production authentication service following OWASP password and token guidelines.',
    },
    quiz: [
      {
        id: 'q-sec1-1',
        question: 'Why do security guides frequently recommend HttpOnly cookies over localStorage for browser authentication tokens?',
        options: [
          'JavaScript cannot read HttpOnly cookies, preventing XSS scripts from directly exfiltrating the token from localStorage',
          'localStorage cannot store strings longer than 20 characters',
          'HttpOnly cookies automatically hash passwords with bcrypt',
          'Browsers delete localStorage every 60 seconds',
        ],
        explanation: 'While other models exist for mobile/API clients, HttpOnly cookies keep browser session tokens out of reach of XSS scripts.',
      },
      {
        id: 'q-sec1-2',
        question: 'Why should passwords be stored with a one-way salted hash (bcrypt/Argon2) rather than reversible AES encryption?',
        options: [
          'One-way salted hashes cannot be decrypted back into plaintext passwords even if the database and keys are compromised, and their slow work factor resists brute force',
          'AES encryption does not work on UTF-8 strings',
          'bcrypt hashes are shorter than 4 characters',
          'Reversible encryption is banned by HTTP/2',
        ],
        explanation: 'A server only needs to verify a password matches its hash — never recover the original plaintext password.',
      },
      {
        id: 'q-sec1-3',
        question: 'What is true about the middle Payload section of a standard signed JWT (JWS)?',
        options: [
          'It is only Base64Url-encoded (readable by anyone), NOT encrypted — the signature only guarantees tamper-evidence',
          'It is encrypted with military-grade RSA so clients cannot inspect its JSON fields',
          'It is stored exclusively on the PostgreSQL server and never sent to the client',
          'It automatically expires every 5 milliseconds',
        ],
        explanation: 'Never place secrets or private PII inside standard JWT payloads because anyone holding the token can decode it.',
      },
    ],
  }),

  'sec-2': buildLocalizedLessonDetail({
    topic: 'OWASP Top 10 Defense: XSS, CSRF, SQLi, Helmet & Rate Limiting',
    focus: 'Harden Express and React applications against Cross-Site Scripting (XSS), CSRF, SQL Injection, and brute-force attacks using Helmet and Rate Limiting.',
    objectives: [
      'Understand how XSS, CSRF, and SQL Injection attacks work and how to neutralize each one',
      'Apply HTTP security headers (CSP, X-Content-Type-Options, HSTS) with Helmet.js',
      'Configure Rate Limiting on sensitive endpoints such as /login and /register',
    ],
    theorySections: [
      {
        heading: 'Defending Against XSS, CSRF & SQL Injection',
        body: 'React automatically escapes text interpolated inside `{value}` to prevent XSS, unless you dangerously inject unsanitized HTML via `dangerouslySetInnerHTML`. Pair React escaping with a strict Content-Security-Policy (CSP), SameSite cookies / CSRF tokens, and parameterized SQL queries to eliminate the classic OWASP Top 10 vectors.',
      },
      {
        heading: 'Helmet Security Headers & Rate Limiting',
        body: 'Adding `helmet()` middleware configures defensive browser headers in one line. Combining it with `express-rate-limit` on authentication routes caps repeated attempts per IP (e.g., 10 login attempts per 15 minutes), stopping automated credential-stuffing bots.',
      },
    ],
    codeExampleTitle: 'Express hardening with Helmet headers and login Rate Limiter',
    codeExampleExplanation: 'Applies defensive security headers globally and limits brute-force attempts on auth routes.',
    steps: [
      ['Sanitize or escape untrusted HTML', 'Avoid raw innerHTML / dangerouslySetInnerHTML on user-supplied text.'],
      ['Enable security headers', 'Configure Helmet and CSP directives to block unauthorized inline scripts.'],
      ['Rate-limit sensitive routes', 'Throttle repeated requests per IP on login and password-reset endpoints.'],
    ],
    hints: [
      'Escape HTML special characters (<, >, &, ", \') or rely on React text escaping to stop XSS.',
      'Use Rate Limiting on authentication routes to throttle brute-force attempts per IP.',
      'Configure HttpOnly cookies so XSS cannot silently read session cookies via document.cookie.',
    ],
    mistake: [
      'Rendering untrusted user comments with innerHTML / dangerouslySetInnerHTML or leaving /api/login unthrottled.',
      'Injected <script> or onerror payloads execute arbitrary JavaScript in victims’ browsers, and unthrottled login routes invite brute-force attacks.',
      'Use safe text bindings (textContent / React JSX), sanitize rich HTML strictly with DOMPurify, and rate-limit auth endpoints.',
    ],
    independent: [
      'Implement an HTML output escaper and in-memory IP rate limiter',
      'Write a safe escapeHtml(str) helper and a sliding-window rate limiter allowing at most N requests per key within a window.',
      'Malicious script strings are neutralized cleanly and requests exceeding the limit are rejected with 429.',
      'Replace &, <, >, ", and \' with HTML entities and track timestamps per client key.',
    ],
    practical: {
      title: 'OWASP Security Hardening Middleware Pack',
      brief: 'Harden an Express API with Helmet, strict CORS, input sanitization, and auth rate limiting.',
      instructions: 'Configure defensive Express security middleware including Helmet headers, login endpoint rate limiting, and safe HTML escaping so OWASP Top 10 vectors are blocked.',
      steps: [
        'Enable helmet() with a Content-Security-Policy directive.',
        'Attach a strict rate limiter (HTTP 429) on /api/auth/login.',
        'Audit frontend templates to remove any unsafe innerHTML interpolation.',
      ],
      deliverable: 'Hardened Express security configuration with automated verification tests.',
    },
    quiz: [
      {
        id: 'q-sec2-1',
        question: 'How does the HttpOnly cookie flag help defend a web application during an XSS incident?',
        options: [
          'It prevents client-side JavaScript (document.cookie) from reading the cookie value',
          'It automatically removes all <script> tags from user comments',
          'It forces the browser to use HTTP instead of HTTPS',
          'It blocks all POST requests from every origin',
        ],
        explanation: 'HttpOnly isolates session cookies from JavaScript access even if an XSS payload runs on the page.',
      },
      {
        id: 'q-sec2-2',
        question: 'Why does rendering user input inside React JSX {userComment} prevent most reflected and stored XSS bugs?',
        options: [
          'React automatically escapes text content before inserting it into the DOM, treating HTML tags as harmless literal text',
          'React strips all spaces from every string',
          'React sends all strings through PostgreSQL first',
          'React disables JavaScript execution in the browser',
        ],
        explanation: 'Safe framework bindings escape special HTML characters automatically unless bypassed with dangerouslySetInnerHTML.',
      },
      {
        id: 'q-sec2-3',
        question: 'What primary threat does Rate Limiting on /api/login mitigate?',
        options: [
          'Automated brute-force and credential-stuffing attacks by capping request frequency per IP or account',
          'Slow CSS animations on mobile phones',
          'Missing primary keys in SQL tables',
          'Expired TLS domain certificates',
        ],
        explanation: 'Rate limiting throttles high-speed password guessing and API abuse by returning HTTP 429 Too Many Requests.',
      },
    ],
  }),

  'sec-5': buildLocalizedLessonDetail({
    topic: 'Secure Cookies (HttpOnly, Secure, SameSite) & Sessions vs JWT',
    focus: 'Configure cookie security attributes accurately and weigh Stateful Sessions against Stateless JWT architectures for revocation and scale.',
    objectives: [
      'Configure HttpOnly, Secure, and SameSite=Lax/Strict flags accurately on auth cookies',
      'Compare Stateful Server Sessions (Redis/DB) with Stateless JWTs regarding instant revocation',
      'Understand CSRF protection mechanics provided by SameSite attributes',
    ],
    theorySections: [
      {
        heading: 'The Three Essential Cookie Flags',
        body: 'Every browser authentication cookie should set three flags: `HttpOnly` (blocks JavaScript from reading the cookie via `document.cookie`), `Secure` (ensures the browser only transmits the cookie over encrypted HTTPS), and `SameSite=Lax` or `Strict` (blocks cross-site forged POST requests to mitigate CSRF).',
      },
      {
        heading: 'Stateful Sessions vs Stateless JWTs',
        body: 'Stateful sessions store a random session ID in Redis or PostgreSQL, making instant logout or account suspension trivial (just delete the session record). Stateless JWTs verify signatures without a DB lookup, which scales easily across microservices, but require short expirations plus revocable Refresh Tokens if you need immediate logout.',
      },
    ],
    codeExampleTitle: 'Setting a hardened authentication cookie in Express',
    codeExampleExplanation: 'Configures res.cookie with httpOnly, secure, sameSite, and maxAge attributes for browser session safety.',
    steps: [
      ['Enable HttpOnly and Secure', 'Prevent JS cookie theft and plaintext HTTP interception.'],
      ['Configure SameSite policy', 'Use SameSite=Lax or Strict to protect state-changing routes against CSRF.'],
      ['Plan session revocation', 'Support explicit logout by clearing cookies and invalidating server-side session or refresh records.'],
    ],
    hints: [
      'Set httpOnly: true so client-side JavaScript cannot access the auth cookie.',
      'Set secure: true in production so cookies only travel over HTTPS.',
      'Set sameSite: "lax" or "strict" to defend against Cross-Site Request Forgery (CSRF).',
    ],
    mistake: [
      'Issuing session cookies without HttpOnly, Secure, or SameSite flags, or assuming a stateless JWT can be revoked without a denylist/refresh store.',
      'Unflagged cookies can be intercepted over Wi-Fi, stolen via XSS, or abused in CSRF attacks; long-lived unrevocable JWTs stay valid even after logout.',
      'Combine HttpOnly + Secure + SameSite cookies with either stateful Redis sessions or short-lived Access Tokens + revocable Refresh Tokens.',
    ],
    independent: [
      'Write a Set-Cookie header builder and security auditor',
      'Implement a function that builds a hardened Set-Cookie string and a validator that flags missing HttpOnly, Secure, or SameSite attributes.',
      'Valid production cookies include all three flags; insecure cookie strings produce explicit audit warnings.',
      'Inspect cookie directives case-insensitively and require SameSite=Lax or SameSite=Strict.',
    ],
    practical: {
      title: 'Hardened Cookie Session Manager',
      brief: 'Implement login, session check, and logout endpoints using hardened HttpOnly cookies.',
      steps: [
        'Emit Set-Cookie with HttpOnly, Secure, SameSite=Lax, and Max-Age on login.',
        'Clear the cookie cleanly and revoke the server-side session record on logout.',
        'Verify cookie attributes in browser DevTools Application tab.',
      ],
      deliverable: 'Production cookie configuration and revocation flow.',
    },
    quiz: [
      {
        id: 'q-sec5-1',
        question: 'Which cookie attribute specifically blocks client-side JavaScript from reading a cookie during an XSS attack?',
        options: [
          'HttpOnly',
          'Max-Age',
          'Domain',
          'Path',
        ],
        explanation: 'HttpOnly hides the cookie from document.cookie while still allowing the browser to send it automatically on HTTP requests.',
      },
      {
        id: 'q-sec5-2',
        question: 'What does the Secure attribute on a browser cookie enforce?',
        options: [
          'The browser transmits the cookie only over encrypted HTTPS connections',
          'The cookie cannot be deleted by the user',
          'The cookie is automatically signed with SHA-512',
          'The cookie is shared across all websites on the internet',
        ],
        explanation: 'Secure prevents cookies from leaking in plaintext over unencrypted HTTP networks.',
      },
      {
        id: 'q-sec5-3',
        question: 'Which attack is primarily mitigated by setting SameSite=Lax or SameSite=Strict on session cookies?',
        options: [
          'Cross-Site Request Forgery (CSRF)',
          'SQL Injection',
          'DNS Cache Poisoning',
          'Buffer Overflow',
        ],
        explanation: 'SameSite restricts browsers from attaching cookies to cross-site forged POST requests.',
      },
    ],
  }),

  'sec-3': buildLocalizedLessonDetail({
    topic: 'RBAC Authorization, IDOR Defense, Refresh Tokens & OAuth 2.0',
    focus: 'Enforce server-side Role-Based Access Control (RBAC), prevent IDOR ownership bugs, and rotate short-lived Access Tokens with revocable Refresh Tokens.',
    objectives: [
      'Distinguish clearly between Authentication (identity) and Authorization (permissions)',
      'Prevent IDOR / BOLA vulnerabilities by verifying resource ownership on every server query',
      'Design a dual-token flow using short-lived Access Tokens and revocable Refresh Tokens',
    ],
    theorySections: [
      {
        heading: 'Authentication vs Authorization & Preventing IDOR',
        body: 'Authentication verifies who a user is (login). Authorization verifies what that user is allowed to do (RBAC roles like ADMIN vs USER, plus resource ownership). An Insecure Direct Object Reference (IDOR / BOLA) happens when `/api/invoices/42` checks that the user is logged in, but forgets to verify `invoice.userId === req.user.id` — letting any user read another customer’s invoice.',
      },
      {
        heading: 'Short-Lived Access Tokens & Refresh Token Rotation',
        body: 'Pairing a 15-minute Access Token with a 7-day Refresh Token stored securely in the database gives you both speed and control. If a refresh token is revoked on logout or detected as reused after rotation, the server immediately cuts off compromised sessions.',
      },
    ],
    codeExampleTitle: 'RBAC guard middleware and ownership check against IDOR',
    codeExampleExplanation: 'Enforces both role permissions and owner matching on the server before returning or mutating a resource.',
    steps: [
      ['Verify user role via middleware', 'Create a requireRole(...roles) guard returning 403 Forbidden for unauthorized users.'],
      ['Enforce ownership checks', 'Filter sensitive queries by both resourceId and authenticated userId to stop IDOR.'],
      ['Rotate refresh tokens safely', 'Keep access tokens short-lived and track revocable refresh tokens server-side.'],
    ],
    hints: [
      'Return 401 Unauthorized when unauthenticated and 403 Forbidden when authenticated without sufficient permissions.',
      'Always verify resource.ownerId === req.user.id (unless role === "admin") to block IDOR.',
      'Separate role checks cleanly into reusable authorization middleware.',
    ],
    mistake: [
      'Hiding an Admin button in React UI while forgetting to enforce role or ownership checks on the Express endpoint.',
      'Attackers call backend endpoints directly; missing server-side ownership checks cause critical IDOR data leaks.',
      'Enforce RBAC and ownerId === req.user.id checks inside every protected server route and database query.',
    ],
    independent: [
      'Implement an RBAC and resource-ownership authorization guard',
      'Write a pure canAccessResource(user, resource, action) policy evaluator supporting admin overrides and strict owner checks.',
      'Allows owners and admins while rejecting other authenticated users with 403.',
      'Check user presence first (401), then role override, then resource.ownerId === user.id.',
    ],
    practical: {
      title: 'Zero-IDOR Multi-Role Authorization Layer',
      brief: 'Protect Express routes with requireAuth, requireRole, and ownership verification plus refresh token rotation.',
      steps: [
        'Write requireRole("admin", "moderator") Express middleware.',
        'Scope invoice and profile routes strictly to req.user.id unless user is admin.',
        'Implement POST /api/auth/refresh rotating stored refresh tokens.',
      ],
      deliverable: 'Server-side RBAC + anti-IDOR authorization architecture.',
    },
    quiz: [
      {
        id: 'q-sec3-1',
        question: 'User A changes /api/orders/101 to /api/orders/102 in the URL and successfully views User B’s private order. What vulnerability is this?',
        options: [
          'IDOR / BOLA (Broken Object Level Authorization) caused by a missing server-side ownership check',
          'Cross-Site Scripting (XSS)',
          'CSS Specificity Leakage',
          'Memory Fragmentation',
        ],
        explanation: 'IDOR/BOLA occurs whenever an API checks authentication but fails to verify whether the logged-in user owns the requested object.',
      },
      {
        id: 'q-sec3-2',
        question: 'What is the exact difference between Authentication and Authorization?',
        options: [
          'Authentication verifies who you are (identity); Authorization verifies what resources and actions you are permitted to access',
          'Authentication applies to CSS files; Authorization applies to SQL tables',
          'Authorization happens before login; Authentication happens after logout',
          'They are identical synonyms in OAuth 2.0',
        ],
        explanation: 'Identity verification (401 on failure) and permission enforcement (403 on failure) are distinct security layers.',
      },
      {
        id: 'q-sec3-3',
        question: 'Why do production auth systems combine a short-lived Access Token with a revocable Refresh Token?',
        options: [
          'Limits damage if an access token leaks while allowing seamless re-authentication and server-side session revocation',
          'Doubles the size of every HTTP header for compression',
          'Eliminates the need for HTTPS encryption',
          'Allows passwords to be stored in plaintext',
        ],
        explanation: 'Short access windows minimize exposure while revocable refresh tokens preserve smooth UX and instant logout control.',
      },
    ],
  }),

  'sec-4': buildLocalizedLessonDetail({
    topic: 'Anti-Bot Protection (Honeypot & Timing), Secrets Hygiene & npm Audit',
    focus: 'Stop automated signup spam using invisible Honeypot fields and timing checks, protect server secrets from client bundles, and audit npm dependencies.',
    objectives: [
      'Understand why VITE_* environment variables are publicly bundled into browser JavaScript',
      'Block automated form bots frictionlessly with Honeypot fields and minimum submission timing',
      'Audit third-party dependencies for known CVEs using npm audit',
    ],
    theorySections: [
      {
        heading: 'Client vs Server Secrets Hygiene',
        body: 'In Vite applications, any environment variable prefixed with `VITE_` is embedded directly into the compiled JavaScript bundle shipped to every browser. Never put database credentials, Stripe secret keys, or private API tokens in `VITE_*` variables — keep secrets exclusively on the backend server via `process.env` and verify `.env` is listed in `.gitignore`.',
      },
      {
        heading: 'Honeypot Anti-Bot Traps & Dependency Auditing',
        body: 'Spam bots scrape HTML forms and blindly populate every `<input>` field within milliseconds. Adding an off-screen hidden Honeypot input (invisible to humans via CSS and `tabIndex={-1}`, `aria-hidden="true"`) combined with a minimum submit duration check catches naive bots without annoying real visitors with CAPTCHAs. Run `npm audit` in CI to catch vulnerable packages early.',
      },
    ],
    codeExampleTitle: 'Server-side Honeypot and submission timing validator',
    codeExampleExplanation: 'Silently rejects bot submissions that populate the hidden honeypot field or submit faster than humanly possible.',
    steps: [
      ['Keep private keys server-side', 'Never expose secret credentials under VITE_* or commit .env files to Git.'],
      ['Add honeypot and timing guards', 'Reject requests where the hidden honeypot field is non-empty or elapsed time is under threshold.'],
      ['Audit dependencies regularly', 'Run npm audit to detect and patch known package vulnerabilities.'],
    ],
    hints: [
      'Reject submissions if the hidden honeypot field contains any text.',
      'Check elapsed time between form render and submit (e.g., < 1500 ms indicates automated bot submission).',
      'Never prefix private backend secrets with VITE_ because Vite embeds them into client bundles.',
    ],
    mistake: [
      'Putting a private API secret in VITE_API_SECRET or committing .env into a public Git repository.',
      'Any visitor can inspect DevTools Sources to steal VITE_* variables, and automated scanners harvest committed GitHub keys within seconds.',
      'Store private keys strictly in server-side environment variables and proxy external calls through backend /api/* routes.',
    ],
    independent: [
      'Build a multi-signal anti-bot form guard',
      'Implement a validator that checks a honeypot field, minimum human fill time, and basic payload integrity before accepting a signup.',
      'Legitimate submissions pass; instant bot submissions or filled honeypots are blocked cleanly.',
      'Verify both `!payload.website` (honeypot) and `Date.now() - payload.formOpenedAt >= 1500`.',
    ],
    practical: {
      title: 'Zero-CAPTCHA Anti-Bot Guard & Secrets Audit',
      brief: 'Add honeypot + timing protection to a contact endpoint and audit client/server environment variables.',
      steps: [
        'Add an aria-hidden off-screen honeypot input to the form.',
        'Validate empty honeypot and >= 1.5s elapsed fill time on the server.',
        'Run npm audit and verify no secret keys use the VITE_ prefix.',
      ],
      deliverable: 'Bot-resistant form pipeline and verified secrets hygiene checklist.',
    },
    quiz: [
      {
        id: 'q-sec4-1',
        question: 'Why must you NEVER put a private Stripe secret key or database password in a VITE_ environment variable?',
        options: [
          'Vite injects all VITE_* variables directly into the public frontend JavaScript bundle visible to any browser user',
          'Vite cannot read strings containing underscores',
          'VITE_* variables are deleted during npm run build',
          'Browsers refuse to load pages that contain environment variables',
        ],
        explanation: 'Frontend bundles are public code; private secrets must stay strictly on the server.',
      },
      {
        id: 'q-sec4-2',
        question: 'How does a Honeypot field protect a registration or contact form from automated spam bots?',
        options: [
          'It is a hidden input real humans leave empty, while automated bots blindly fill every field and get rejected on the server',
          'It encrypts the user’s email address with SHA-256',
          'It slows down the user’s internet connection',
          'It blocks all mobile Safari users automatically',
        ],
        explanation: 'Honeypots catch simple form-filling bots with zero UX friction for legitimate users.',
      },
      {
        id: 'q-sec4-3',
        question: 'Which built-in npm command scans your project’s dependency tree for publicly disclosed security vulnerabilities (CVEs)?',
        options: [
          'npm audit',
          'npm format',
          'npm clean',
          'npm doctor-sec',
        ],
        explanation: 'npm audit checks installed package versions against security advisories and reports severity and upgrade paths.',
      },
    ],
  }),
};
