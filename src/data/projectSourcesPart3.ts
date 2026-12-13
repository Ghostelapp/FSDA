import { ProjectSourceFile } from '../types';

export const PROJECT_SOURCES_PART_3: Record<string, ProjectSourceFile[]> = {
  // =========================================================================
  // PROJEKT 9: CodeMarket — E-Commerce Platform + Stripe Checkout & Webhooks
  // =========================================================================
  'proj-9': [
    {
      path: 'index.html',
      language: 'html',
      description: 'Dokument główny aplikacji i punkt montowania React.',
      code: `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>CodeMarket</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/client/src/main.tsx"></script>
  </body>
</html>`,
    },
    {
      path: 'client/src/main.tsx',
      language: 'tsx',
      description: 'Uruchomienie interfejsu w przeglądarce.',
      code: `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';

createRoot(document.getElementById('root')!).render(<App />);`,
    },
    {
      path: 'vite.config.ts',
      language: 'typescript',
      description: 'Oddzielny katalog klienta i lokalne proxy API.',
      code: `import { defineConfig } from 'vite';

export default defineConfig({
  build: { outDir: 'dist/client' },
  server: { proxy: { '/api': 'http://localhost:4100' } },
});`,
    },
    {
      path: 'package.json',
      language: 'json',
      description: 'Konfiguracja Full-Stack E-Commerce (Express, Stripe SDK, PostgreSQL, Zod, React 19).',
      code: `{
  "name": "codemarket-ecommerce",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev:server": "tsx watch server/src/index.ts",
    "dev:client": "vite",
    "build:server": "tsc -p tsconfig.json",
    "build:client": "vite build",
    "start": "node dist/server/src/index.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "helmet": "^8.0.0",
    "pg": "^8.13.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "stripe": "^17.5.0",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/node": "^22.10.5",
    "@types/pg": "^8.11.10",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tsx": "^4.19.2",
    "typescript": "^5.7.3",
    "vite": "^6.0.7"
  }
}`
    },
    {
      path: 'tsconfig.json',
      language: 'json',
      description: 'Ścisła konfiguracja TypeScript dla serwera płatności i klienta React.',
      code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["server/src/**/*", "client/src/**/*"]
}`
    },
    {
      path: '.env.example',
      language: 'bash',
      description: 'Szablon zmiennych środowiskowych: baza PostgreSQL i klucze Stripe (test mode).',
      code: `PORT=4100
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/codemarket
STRIPE_SECRET_KEY=sk_test_replace_with_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_replace_with_your_stripe_webhook_secret`
    },
    {
      path: 'database/schema.sql',
      language: 'sql',
      description: 'Schemat bazy PostgreSQL: produkty (ceny w groszach), zamówienia, pozycje oraz tabela idempotencji webhooków.',
      code: `CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(64) NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_email VARCHAR(255) NOT NULL,
  promo_code VARCHAR(32),
  discount_cents INTEGER NOT NULL DEFAULT 0,
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
  status VARCHAR(32) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  stripe_session_id VARCHAR(255) UNIQUE,
  stripe_payment_intent_id VARCHAR(255),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents > 0)
);

-- Tabela gwarantująca idempotencję obsługi zdarzeń Stripe
CREATE TABLE IF NOT EXISTS processed_stripe_events (
  event_id VARCHAR(255) PRIMARY KEY,
  event_type VARCHAR(120) NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_email ON orders (customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

INSERT INTO products (sku, name, category, description, price_cents, stock)
VALUES
  ('KEY-MECH-75', 'Klawiatura Mechaniczna Pro 75%', 'Hardware', 'Hot-swap tactile switches, aluminiowa obudowa CNC, QMK/VIA.', 54900, 18),
  ('MON-4K-27', 'Monitor IPS 27" 4K USB-C 90W', 'Hardware', 'Matryca 99% sRGB, jedno kablowe zasilanie i obraz dla laptopa.', 189900, 9),
  ('COURSE-TS-PRO', 'Architektura TypeScript & Node.js', 'Edukacja', 'Kompletny podręcznik inżynierski + repozytorium 10 projektów.', 24900, 999),
  ('DESK-MAT-XL', 'Mata Biurkowa Wool Felt XL', 'Akcesoria', 'Antypoślizgowa mata 90x40 cm redukująca hałas klawiatury.', 12900, 42)
ON CONFLICT (sku) DO NOTHING;`
    },
    {
      path: 'server/src/validators/orderSchema.ts',
      language: 'typescript',
      description: 'Walidacja Zod payloadu koszyka oraz kalkulacja rabatu (nigdy nie ufamy cenom z klienta).',
      code: `import { z } from 'zod';

export const checkoutPayloadSchema = z.object({
  customerEmail: z.string().trim().email('Podaj poprawny adres e-mail'),
  promoCode: z
    .string()
    .trim()
    .toUpperCase()
    .max(32)
    .optional(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid('Nieprawidłowy identyfikator produktu'),
        quantity: z.number().int().min(1).max(20)
      })
    )
    .min(1, 'Koszyk nie może być pusty')
    .max(30)
});

export type CheckoutPayload = z.infer<typeof checkoutPayloadSchema>;

export const PROMO_RATES: Record<string, number> = {
  DEV20: 0.2,
  WELCOME10: 0.1
};

export function calculateDiscountCents(subtotalCents: number, promoCode?: string): number {
  if (!promoCode) return 0;
  const rate = PROMO_RATES[promoCode.toUpperCase()] ?? 0;
  return Math.round(subtotalCents * rate);
}`
    },
    {
      path: 'server/src/services/stripeService.ts',
      language: 'typescript',
      description: 'Serwis Stripe Checkout: pobiera autorytatywne ceny z PostgreSQL, tworzy zamówienie i sesję płatności.',
      code: `import Stripe from 'stripe';
import { Pool } from 'pg';
import { CheckoutPayload, calculateDiscountCents } from '../validators/orderSchema.js';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2025-01-27.acacia' as Stripe.LatestApiVersion
});

interface DbProduct {
  id: string;
  name: string;
  price_cents: number;
  stock: number;
  currency: string;
}

export async function createCheckoutSessionForOrder(pool: Pool, payload: CheckoutPayload) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const productIds = payload.items.map((item) => item.productId);
    const { rows: products } = await client.query<DbProduct>(
      \`SELECT id, name, price_cents, stock, currency
       FROM products
       WHERE id = ANY($1::uuid[]) AND active = TRUE
       FOR UPDATE\`,
      [productIds]
    );

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotalCents = 0;

    const resolvedItems = payload.items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new Error(\`Produkt \${item.productId} nie jest dostępny.\`);
      }
      if (product.stock < item.quantity) {
        throw new Error(\`Brak wystarczającej liczby sztuk produktu: \${product.name}.\`);
      }
      subtotalCents += product.price_cents * item.quantity;
      return { product, quantity: item.quantity };
    });

    const discountCents = calculateDiscountCents(subtotalCents, payload.promoCode);
    const totalCents = Math.max(0, subtotalCents - discountCents);

    const orderInsert = await client.query<{ id: string }>(
      \`INSERT INTO orders (customer_email, promo_code, discount_cents, total_cents, currency, status)
       VALUES ($1, $2, $3, $4, 'PLN', 'pending')
       RETURNING id\`,
      [payload.customerEmail, payload.promoCode ?? null, discountCents, totalCents]
    );

    const orderId = orderInsert.rows[0].id;

    for (const { product, quantity } of resolvedItems) {
      await client.query(
        \`INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents)
         VALUES ($1, $2, $3, $4)\`,
        [orderId, product.id, quantity, product.price_cents]
      );
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const discountFactor = subtotalCents > 0 ? totalCents / subtotalCents : 1;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: payload.customerEmail,
      payment_method_types: ['card', 'blik', 'p24'],
      line_items: resolvedItems.map(({ product, quantity }) => ({
        quantity,
        price_data: {
          currency: product.currency.toLowerCase(),
          unit_amount: Math.max(100, Math.round(product.price_cents * discountFactor)),
          product_data: { name: product.name }
        }
      })),
      metadata: { orderId },
      success_url: \`\${clientUrl}/checkout/success?orderId=\${orderId}\`,
      cancel_url: \`\${clientUrl}/checkout/cancelled?orderId=\${orderId}\`
    });

    await client.query(
      'UPDATE orders SET stripe_session_id = $1 WHERE id = $2',
      [session.id, orderId]
    );

    await client.query('COMMIT');

    return {
      orderId,
      sessionId: session.id,
      checkoutUrl: session.url,
      subtotalCents,
      discountCents,
      totalCents
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}`
    },
    {
      path: 'server/src/webhooks/stripeWebhook.ts',
      language: 'typescript',
      description: 'Idempotentny handler webhooków Stripe weryfikujący podpis HMAC i aktualizujący stany magazynowe w transakcji.',
      code: `import { Request, Response } from 'express';
import { Pool } from 'pg';
import Stripe from 'stripe';
import { stripe } from '../services/stripeService.js';

export function createStripeWebhookHandler(pool: Pool) {
  return async (req: Request, res: Response): Promise<void> => {
    const signature = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!signature || typeof signature !== 'string' || !webhookSecret) {
      res.status(400).json({ error: 'Brak nagłówka stripe-signature lub klucza webhooka.' });
      return;
    }

    let event: Stripe.Event;
    try {
      // req.body jest surowym Bufferem dzięki express.raw({ type: 'application/json' })
      event = stripe.webhooks.constructEvent(req.body as Buffer, signature, webhookSecret);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Nieprawidłowy podpis';
      res.status(400).send(\`Webhook Signature Verification Failed: \${msg}\`);
      return;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const dedup = await client.query(
        \`INSERT INTO processed_stripe_events (event_id, event_type)
         VALUES ($1, $2)
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id\`,
        [event.id, event.type]
      );

      if (dedup.rowCount === 0) {
        await client.query('COMMIT');
        res.status(200).json({ received: true, duplicate: true });
        return;
      }

      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.orderId;

        if (orderId) {
          await client.query(
            \`UPDATE orders
             SET status = 'paid',
                 stripe_payment_intent_id = $1,
                 paid_at = NOW()
             WHERE id = $2 AND status = 'pending'\`,
            [String(session.payment_intent || ''), orderId]
          );

          await client.query(
            \`UPDATE products p
             SET stock = GREATEST(0, p.stock - oi.quantity)
             FROM order_items oi
             WHERE oi.order_id = $1 AND oi.product_id = p.id\`,
            [orderId]
          );
        }
      } else if (event.type === 'checkout.session.expired' || event.type === 'payment_intent.payment_failed') {
        const obj = event.data.object as { metadata?: { orderId?: string } };
        if (obj.metadata?.orderId) {
          await client.query(
            "UPDATE orders SET status = 'failed' WHERE id = $1 AND status = 'pending'",
            [obj.metadata.orderId]
          );
        }
      }

      await client.query('COMMIT');
      res.status(200).json({ received: true });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('[StripeWebhook] Błąd przetwarzania:', err);
      res.status(500).json({ error: 'Błąd przetwarzania webhooka' });
    } finally {
      client.release();
    }
  };
}`
    },
    {
      path: 'server/src/index.ts',
      language: 'typescript',
      description: 'Serwer Express montujący raw-body webhook PRZED express.json(), katalog produktów i endpoint checkout.',
      code: `import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Pool } from 'pg';
import { checkoutPayloadSchema } from './validators/orderSchema.js';
import { createCheckoutSessionForOrder } from './services/stripeService.js';
import { createStripeWebhookHandler } from './webhooks/stripeWebhook.js';

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));

// KRYTYCZNE: Endpoint webhooka Stripe wymaga surowego Bufferu do weryfikacji HMAC
app.post(
  '/api/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  createStripeWebhookHandler(pool)
);

app.use(express.json({ limit: '64kb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'disconnected' });
  }
});

app.get('/api/products', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : null;
  const search = typeof req.query.q === 'string' ? req.query.q.trim() : null;

  const { rows } = await pool.query(
    \`SELECT id, sku, name, category, description, price_cents, currency, stock
     FROM products
     WHERE active = TRUE
       AND ($1::text IS NULL OR category = $1)
       AND ($2::text IS NULL OR name ILIKE '%' || $2 || '%' OR description ILIKE '%' || $2 || '%')
     ORDER BY created_at DESC\`,
    [category, search]
  );

  res.json({ products: rows });
});

app.post('/api/checkout', async (req, res) => {
  const parsed = checkoutPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Błąd walidacji koszyka', details: parsed.error.flatten() });
    return;
  }

  try {
    const result = await createCheckoutSessionForOrder(pool, parsed.data);
    res.status(201).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Nie udało się utworzyć sesji płatności';
    res.status(422).json({ error: message });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  const { rows } = await pool.query(
    \`SELECT id, customer_email, promo_code, discount_cents, total_cents, currency, status, paid_at, created_at
     FROM orders WHERE id = $1\`,
    [req.params.id]
  );

  if (rows.length === 0) {
    res.status(404).json({ error: 'Zamówienie nie zostało znalezione' });
    return;
  }

  res.json({ order: rows[0] });
});

const PORT = Number(process.env.PORT || 4100);
app.listen(PORT, () => {
  console.log(\`[CodeMarket] API nasłuchuje na porcie \${PORT}\`);
});`
    },
    {
      path: 'client/src/context/CartContext.tsx',
      language: 'tsx',
      description: 'Kontekst koszyka React z zapisem w localStorage, obsługą kodów rabatowych (DEV20 / WELCOME10) i sumowaniem.',
      code: `import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  description: string;
  price_cents: number;
  currency: string;
  stock: number;
}

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  promoCode: string;
  setPromoCode: (code: string) => void;
  addItem: (product: StoreProduct) => void;
  updateQuantity: (productId: string, delta: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  itemCount: number;
}

const STORAGE_KEY = 'codemarket_cart_v1';
const PROMO_RATES: Record<string, number> = { DEV20: 0.2, WELCOME10: 0.1 };

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [promoCode, setPromoCode] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product: StoreProduct) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.stock, i.quantity + 1) }
            : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: Math.min(i.product.stock, i.quantity + delta) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => setItems([]);

  const totals = useMemo(() => {
    const subtotalCents = items.reduce((acc, i) => acc + i.product.price_cents * i.quantity, 0);
    const rate = PROMO_RATES[promoCode.trim().toUpperCase()] ?? 0;
    const discountCents = Math.round(subtotalCents * rate);
    return {
      subtotalCents,
      discountCents,
      totalCents: Math.max(0, subtotalCents - discountCents),
      itemCount: items.reduce((acc, i) => acc + i.quantity, 0)
    };
  }, [items, promoCode]);

  return (
    <CartContext.Provider
      value={{
        items,
        promoCode,
        setPromoCode,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        ...totals
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart musi być używany wewnątrz CartProvider');
  return ctx;
}`
    },
    {
      path: 'client/src/App.tsx',
      language: 'tsx',
      description: 'Interfejs sklepu CodeMarket: filtrowanie kategorii, koszyk boczny, kod rabatowy i przekierowanie do Stripe Checkout.',
      code: `import React, { useEffect, useState } from 'react';
import { CartProvider, StoreProduct, useCart } from './context/CartContext.js';

const formatPln = (cents: number) =>
  new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(cents / 100);

const Storefront: React.FC = () => {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [category, setCategory] = useState<string>('ALL');
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    items,
    promoCode,
    setPromoCode,
    addItem,
    updateQuantity,
    subtotalCents,
    discountCents,
    totalCents,
    itemCount
  } = useCart();

  useEffect(() => {
    const params = category !== 'ALL' ? \`?category=\${encodeURIComponent(category)}\` : '';
    fetch(\`/api/products\${params}\`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => setStatusMsg('Nie udało się załadować katalogu produktów.'));
  }, [category]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerEmail: email,
          promoCode: promoCode.trim() || undefined,
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity }))
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd płatności');

      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      } else {
        setStatusMsg(\`Utworzono zamówienie #\${data.orderId}\`);
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Błąd sieci');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: 24, fontFamily: 'Inter, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1>CodeMarket — Sklep dla Developerów</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {['ALL', 'Hardware', 'Edukacja', 'Akcesoria'].map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} type="button">
              {cat === 'ALL' ? 'Wszystkie' : cat}
            </button>
          ))}
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {products.map((product) => (
            <article key={product.id} style={{ border: '1px solid #334155', borderRadius: 12, padding: 16 }}>
              <small>{product.category}</small>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <strong>{formatPln(product.price_cents)}</strong>
              <div>
                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => addItem(product)}
                >
                  {product.stock > 0 ? 'Dodaj do koszyka' : 'Wyprzedane'}
                </button>
              </div>
            </article>
          ))}
        </section>

        <aside style={{ border: '1px solid #334155', borderRadius: 12, padding: 16 }}>
          <h2>Koszyk ({itemCount})</h2>
          {items.map(({ product, quantity }) => (
            <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span>{product.name}</span>
              <span>
                <button type="button" onClick={() => updateQuantity(product.id, -1)}>-</button>
                {' '}{quantity}{' '}
                <button type="button" onClick={() => updateQuantity(product.id, 1)}>+</button>
              </span>
            </div>
          ))}

          <form onSubmit={handleCheckout} style={{ display: 'grid', gap: 10, marginTop: 16 }}>
            <input
              type="text"
              placeholder="Kod rabatowy (np. DEV20)"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
            <input
              type="email"
              required
              placeholder="Twój adres e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div>Suma częściowa: {formatPln(subtotalCents)}</div>
            {discountCents > 0 && <div>Rabat: -{formatPln(discountCents)}</div>}
            <strong>Do zapłaty: {formatPln(totalCents)}</strong>
            {statusMsg && <p role="alert">{statusMsg}</p>}
            <button type="submit" disabled={submitting || items.length === 0}>
              {submitting ? 'Przekierowywanie do Stripe...' : 'Zapłać przez Stripe'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <CartProvider>
      <Storefront />
    </CartProvider>
  );
}`
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'Dokumentacja uruchomienia sklepu CodeMarket, bazy PostgreSQL oraz lokalnego tunelu Stripe CLI.',
      code: `# CodeMarket — Full-Stack E-Commerce + Stripe

Kompletna platforma sprzedażowa z walidacją cen po stronie serwera, obsługą kodów rabatowych (\`DEV20\`, \`WELCOME10\`) oraz idempotentnym przetwarzaniem webhooków Stripe.

## Uruchomienie krok po kroku

1. Skopiuj plik konfiguracyjny i uzupełnij zmienne:
   \`\`\`bash
   cp .env.example .env
   \`\`\`
2. Zainstaluj zależności i zainicjalizuj bazę PostgreSQL:
   \`\`\`bash
   npm install
   psql "$DATABASE_URL" -f database/schema.sql
   \`\`\`
3. Uruchom serwer API i aplikację kliencką:
   \`\`\`bash
   npm run dev:server
   npm run dev:client
   \`\`\`
4. Przekieruj lokalne webhooki Stripe (Stripe CLI):
   \`\`\`bash
   stripe listen --forward-to localhost:4100/api/webhooks/stripe
   \`\`\`

## Kluczowe zabezpieczenia
- Ceny produktów i rabaty są zawsze przeliczane po stronie backendu na podstawie rekordów z bazy.
- Transakcja \`FOR UPDATE\` zabezpiecza stan magazynowy przed wyścigiem (race condition).
- Tabela \`processed_stripe_events\` gwarantuje idempotencję przy ponowieniach webhooka.`
    }
  ],

  // =========================================================================
  // PROJEKT 10: TeamSync — B2B SaaS Multi-Tenant Workspace + Billing
  // =========================================================================
  'proj-10': [
    {
      path: 'index.html',
      language: 'html',
      description: 'Dokument główny aplikacji i punkt montowania React.',
      code: `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>TeamSync</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/client/src/main.tsx"></script>
  </body>
</html>`,
    },
    {
      path: 'database/demo.sql',
      language: 'sql',
      description: 'Dane do lokalnych ćwiczeń z członkostwem.',
      code: `BEGIN;
INSERT INTO organizations (slug,name) VALUES ('acme-corp','Acme') ON CONFLICT DO NOTHING;
INSERT INTO users (id,email,full_name) VALUES ('00000000-0000-4000-8000-000000000001','demo@example.test','Demo') ON CONFLICT DO NOTHING;
INSERT INTO memberships (tenant_id,user_id,role)
SELECT id,'00000000-0000-4000-8000-000000000001','owner' FROM organizations WHERE slug='acme-corp' ON CONFLICT DO NOTHING;
COMMIT;`,
    },
    {
      path: 'client/src/main.tsx',
      language: 'tsx',
      description: 'Uruchomienie interfejsu w przeglądarce.',
      code: `import React from 'react';
import { createRoot } from 'react-dom/client';
import { WorkspaceDashboard } from './WorkspaceDashboard.js';

// Local lab only. In production the server must derive identity from the session.
createRoot(document.getElementById('root')!).render(
  <WorkspaceDashboard userId="00000000-0000-4000-8000-000000000001" organizations={['acme-corp']} />
);`,
    },
    {
      path: 'vite.config.ts',
      language: 'typescript',
      description: 'Oddzielny katalog klienta i lokalne proxy API.',
      code: `import { defineConfig } from 'vite';

export default defineConfig({
  build: { outDir: 'dist/client' },
  server: { proxy: { '/api': 'http://localhost:4200' } },
});`,
    },
    {
      path: 'package.json',
      language: 'json',
      description: 'Zależności platformy SaaS Multi-Tenant (Express, PostgreSQL, Stripe Billing, Zod, React 19).',
      code: `{
  "name": "teamsync-b2b-saas",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev:server": "tsx watch src/server.ts",
    "dev:client": "vite",
    "build": "tsc -p tsconfig.json && vite build",
    "start": "node dist/src/server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "helmet": "^8.0.0",
    "pg": "^8.13.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "stripe": "^17.5.0",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/node": "^22.10.5",
    "@types/pg": "^8.11.10",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tsx": "^4.19.2",
    "typescript": "^5.7.3",
    "vite": "^6.0.7"
  }
}`
    },
    {
      path: 'tsconfig.json',
      language: 'json',
      description: 'Konfiguracja TypeScript w trybie strict dla aplikacji multi-tenant.',
      code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["src/**/*", "client/src/**/*"]
}`
    },
    {
      path: '.env.example',
      language: 'bash',
      description: 'Zmienne środowiskowe: PostgreSQL, Stripe Billing Portal oraz adres aplikacji.',
      code: `PORT=4200
APP_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/teamsync
STRIPE_SECRET_KEY=sk_test_replace_with_key
STRIPE_PRICE_PRO=price_pro_monthly_id
STRIPE_PRICE_ENTERPRISE=price_enterprise_monthly_id`
    },
    {
      path: 'database/schema.sql',
      language: 'sql',
      description: 'Schemat Multi-Tenant PostgreSQL: organizacje, członkostwa RBAC, zaproszenia z tokenem SHA-256 i projekty izolowane przez tenant_id.',
      code: `CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  plan VARCHAR(24) NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  stripe_customer_id VARCHAR(120),
  stripe_subscription_id VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(24) NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, user_id)
);

CREATE TABLE IF NOT EXISTS invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(24) NOT NULL CHECK (role IN ('admin', 'member')),
  token_hash CHAR(64) UNIQUE NOT NULL,
  invited_by UUID NOT NULL REFERENCES users(id),
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workspace_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(140) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_memberships_tenant ON memberships (tenant_id);
CREATE INDEX IF NOT EXISTS idx_invitations_tenant ON invitations (tenant_id);
CREATE INDEX IF NOT EXISTS idx_projects_tenant ON workspace_projects (tenant_id);`
    },
    {
      path: 'src/middleware/tenantMiddleware.ts',
      language: 'typescript',
      description: 'Middleware izolacji tenantów: weryfikuje członkostwo użytkownika w organizacji i wymusza role RBAC.',
      code: `import { NextFunction, Request, Response } from 'express';
import { Pool } from 'pg';

export type TenantRole = 'owner' | 'admin' | 'member';
export type PlanTier = 'free' | 'pro' | 'enterprise';

export interface TenantContext {
  tenantId: string;
  tenantSlug: string;
  plan: PlanTier;
  userId: string;
  role: TenantRole;
}

declare global {
  namespace Express {
    interface Request {
      tenant?: TenantContext;
    }
  }
}

export function createTenantGuard(pool: Pool) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId = req.header('x-user-id');
    const tenantSlug = req.params.orgSlug || req.header('x-tenant-slug');

    if (!userId || !tenantSlug) {
      res.status(401).json({ error: 'Wymagana identyfikacja użytkownika oraz organizacji (tenant).' });
      return;
    }

    const { rows } = await pool.query<{
      tenant_id: string;
      slug: string;
      plan: PlanTier;
      role: TenantRole;
    }>(
      \`SELECT o.id AS tenant_id, o.slug, o.plan, m.role
       FROM organizations o
       INNER JOIN memberships m ON m.tenant_id = o.id
       WHERE o.slug = $1 AND m.user_id = $2\`,
      [tenantSlug, userId]
    );

    if (rows.length === 0) {
      res.status(403).json({ error: 'Brak dostępu do zasobów wybranej organizacji.' });
      return;
    }

    req.tenant = {
      tenantId: rows[0].tenant_id,
      tenantSlug: rows[0].slug,
      plan: rows[0].plan,
      userId,
      role: rows[0].role
    };

    next();
  };
}

export function requireTenantRoles(allowedRoles: TenantRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.tenant || !allowedRoles.includes(req.tenant.role)) {
      res.status(403).json({ error: 'Niewystarczające uprawnienia w organizacji.' });
      return;
    }
    next();
  };
}`
    },
    {
      path: 'src/billing/subscriptionService.ts',
      language: 'typescript',
      description: 'Limity planów SaaS (Free/Pro/Enterprise), kontrola miejsc (seat quota) i integracja Stripe Billing Portal.',
      code: `import Stripe from 'stripe';
import { Pool } from 'pg';
import { PlanTier } from '../middleware/tenantMiddleware.js';

export const PLAN_LIMITS: Record<PlanTier, { maxSeats: number; maxProjects: number; label: string }> = {
  free: { maxSeats: 3, maxProjects: 3, label: 'Free (do 3 osób)' },
  pro: { maxSeats: 25, maxProjects: 50, label: 'Pro (do 25 osób)' },
  enterprise: { maxSeats: 500, maxProjects: 1000, label: 'Enterprise (bez limitu)' }
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2025-01-27.acacia' as Stripe.LatestApiVersion
});

export async function getSeatUsage(pool: Pool, tenantId: string, plan: PlanTier) {
  const [{ rows: members }, { rows: pendingInvites }] = await Promise.all([
    pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM memberships WHERE tenant_id = $1', [tenantId]),
    pool.query<{ count: string }>(
      'SELECT COUNT(*) AS count FROM invitations WHERE tenant_id = $1 AND accepted_at IS NULL AND expires_at > NOW()',
      [tenantId]
    )
  ]);

  const activeSeats = Number(members[0]?.count ?? 0);
  const reservedSeats = Number(pendingInvites[0]?.count ?? 0);
  const limit = PLAN_LIMITS[plan].maxSeats;

  return {
    plan,
    activeSeats,
    reservedSeats,
    usedSeats: activeSeats + reservedSeats,
    maxSeats: limit,
    canInvite: activeSeats + reservedSeats < limit
  };
}

export async function assertCanInviteSeat(pool: Pool, tenantId: string, plan: PlanTier): Promise<void> {
  const usage = await getSeatUsage(pool, tenantId, plan);
  if (!usage.canInvite) {
    throw new Error(
      \`Osiągnięto limit miejsc dla planu \${plan.toUpperCase()} (\${usage.usedSeats}/\${usage.maxSeats}). Przejdź na wyższy plan.\`
    );
  }
}

export async function createBillingPortalUrl(pool: Pool, tenantId: string): Promise<string> {
  const { rows } = await pool.query<{ stripe_customer_id: string | null }>(
    'SELECT stripe_customer_id FROM organizations WHERE id = $1',
    [tenantId]
  );

  const customerId = rows[0]?.stripe_customer_id;
  if (!customerId) {
    throw new Error('Organizacja nie posiada jeszcze aktywnego profilu rozliczeniowego Stripe.');
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: \`\${process.env.APP_URL || 'http://localhost:5173'}/settings/billing\`
  });

  return portalSession.url;
}`
    },
    {
      path: 'src/routes/invitations.ts',
      language: 'typescript',
      description: 'Endpointy wysyłki i akceptacji zaproszeń zespołowych z hashowaniem tokenów SHA-256 i kontrolą limitu miejsc.',
      code: `import crypto from 'node:crypto';
import { Router } from 'express';
import { Pool } from 'pg';
import { z } from 'zod';
import { requireTenantRoles } from '../middleware/tenantMiddleware.js';
import { assertCanInviteSeat, getSeatUsage } from '../billing/subscriptionService.js';

const createInviteSchema = z.object({
  email: z.string().trim().email(),
  role: z.enum(['admin', 'member']).default('member')
});

function sha256(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function createInvitationsRouter(pool: Pool): Router {
  const router = Router();

  router.get('/seats', async (req, res) => {
    const { tenantId, plan } = req.tenant!;
    const usage = await getSeatUsage(pool, tenantId, plan);
    res.json(usage);
  });

  router.post('/invitations', requireTenantRoles(['owner', 'admin']), async (req, res) => {
    const parsed = createInviteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Nieprawidłowe dane zaproszenia', details: parsed.error.flatten() });
      return;
    }

    const { tenantId, plan, userId } = req.tenant!;
    try {
      await assertCanInviteSeat(pool, tenantId, plan);

      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = sha256(rawToken);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const { rows } = await pool.query<{ id: string }>(
        \`INSERT INTO invitations (tenant_id, email, role, token_hash, invited_by, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id\`,
        [tenantId, parsed.data.email.toLowerCase(), parsed.data.role, tokenHash, userId, expiresAt]
      );

      res.status(201).json({
        invitationId: rows[0].id,
        email: parsed.data.email.toLowerCase(),
        role: parsed.data.role,
        inviteLink: \`\${process.env.APP_URL || 'http://localhost:5173'}/invite/\${rawToken}\`,
        expiresAt: expiresAt.toISOString()
      });
    } catch (err) {
      res.status(402).json({ error: err instanceof Error ? err.message : 'Nie można utworzyć zaproszenia' });
    }
  });

  router.post('/invitations/accept', async (req, res) => {
    const token = typeof req.body?.token === 'string' ? req.body.token : '';
    const userId = req.header('x-user-id');
    if (!token || !userId) {
      res.status(400).json({ error: 'Brak tokenu zaproszenia lub identyfikatora użytkownika.' });
      return;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query<{ id: string; tenant_id: string; role: string }>(
        \`SELECT id, tenant_id, role
         FROM invitations
         WHERE token_hash = $1 AND accepted_at IS NULL AND expires_at > NOW()
         FOR UPDATE\`,
        [sha256(token)]
      );

      if (rows.length === 0) {
        await client.query('ROLLBACK');
        res.status(404).json({ error: 'Zaproszenie wygasło lub jest nieprawidłowe.' });
        return;
      }

      const invite = rows[0];
      await client.query(
        \`INSERT INTO memberships (tenant_id, user_id, role)
         VALUES ($1, $2, $3)
         ON CONFLICT (tenant_id, user_id) DO UPDATE SET role = EXCLUDED.role\`,
        [invite.tenant_id, userId, invite.role]
      );
      await client.query('UPDATE invitations SET accepted_at = NOW() WHERE id = $1', [invite.id]);
      await client.query('COMMIT');

      res.json({ joinedTenantId: invite.tenant_id, role: invite.role });
    } catch (err) {
      await client.query('ROLLBACK');
      res.status(500).json({ error: 'Błąd podczas akceptacji zaproszenia.' });
    } finally {
      client.release();
    }
  });

  return router;
}`
    },
    {
      path: 'src/server.ts',
      language: 'typescript',
      description: 'Serwer Express dla B2B SaaS z izolowanymi trasami /api/orgs/:orgSlug oraz zarządzaniem subskrypcją.',
      code: `import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Pool } from 'pg';
import { z } from 'zod';
import { createTenantGuard, requireTenantRoles } from './middleware/tenantMiddleware.js';
import { createInvitationsRouter } from './routes/invitations.js';
import { createBillingPortalUrl } from './billing/subscriptionService.js';

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(helmet());
app.use(cors({ origin: process.env.APP_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '64kb' }));

const tenantGuard = createTenantGuard(pool);

app.get('/api/orgs/:orgSlug/projects', tenantGuard, async (req, res) => {
  const { rows } = await pool.query(
    \`SELECT id, name, status, created_at
     FROM workspace_projects
     WHERE tenant_id = $1
     ORDER BY created_at DESC\`,
    [req.tenant!.tenantId]
  );
  res.json({ tenant: req.tenant, projects: rows });
});

app.post('/api/orgs/:orgSlug/projects', tenantGuard, requireTenantRoles(['owner', 'admin', 'member']), async (req, res) => {
  const schema = z.object({ name: z.string().trim().min(2).max(140) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Podaj poprawną nazwę projektu (min. 2 znaki).' });
    return;
  }

  const { rows } = await pool.query(
    \`INSERT INTO workspace_projects (tenant_id, name)
     VALUES ($1, $2)
     RETURNING id, name, status, created_at\`,
    [req.tenant!.tenantId, parsed.data.name]
  );
  res.status(201).json({ project: rows[0] });
});

app.post('/api/orgs/:orgSlug/billing/portal', tenantGuard, requireTenantRoles(['owner']), async (req, res) => {
  try {
    const url = await createBillingPortalUrl(pool, req.tenant!.tenantId);
    res.json({ url });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Błąd Stripe Portal' });
  }
});

app.use('/api/orgs/:orgSlug', tenantGuard, createInvitationsRouter(pool));

const PORT = Number(process.env.PORT || 4200);
app.listen(PORT, () => {
  console.log(\`[TeamSync] SaaS API uruchomione na porcie \${PORT}\`);
});`
    },
    {
      path: 'client/src/WorkspaceDashboard.tsx',
      language: 'tsx',
      description: 'Panel organizacji B2B SaaS: przełącznik tenantów, pasek wykorzystania miejsc, formularz zaproszeń i portal subskrypcji.',
      code: `import React, { useEffect, useState } from 'react';

interface SeatUsage {
  plan: 'free' | 'pro' | 'enterprise';
  activeSeats: number;
  reservedSeats: number;
  usedSeats: number;
  maxSeats: number;
  canInvite: boolean;
}

interface WorkspaceProject {
  id: string;
  name: string;
  status: string;
}

export const WorkspaceDashboard: React.FC<{ userId: string; organizations: string[] }> = ({
  userId,
  organizations
}) => {
  const [orgSlug, setOrgSlug] = useState(organizations[0] || 'acme-corp');
  const [seats, setSeats] = useState<SeatUsage | null>(null);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'member' | 'admin'>('member');
  const [feedback, setFeedback] = useState<string | null>(null);

  const authHeaders = {
    'Content-Type': 'application/json',
    'x-user-id': userId
  };

  const loadWorkspace = async (slug: string) => {
    const [seatsRes, projRes] = await Promise.all([
      fetch(\`/api/orgs/\${slug}/seats\`, { headers: authHeaders }),
      fetch(\`/api/orgs/\${slug}/projects\`, { headers: authHeaders })
    ]);
    if (seatsRes.ok) setSeats(await seatsRes.json());
    if (projRes.ok) {
      const data = await projRes.json();
      setProjects(data.projects || []);
    }
  };

  useEffect(() => {
    loadWorkspace(orgSlug);
  }, [orgSlug]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch(\`/api/orgs/\${orgSlug}/invitations\`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ email: inviteEmail, role: inviteRole })
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || 'Błąd wysyłki zaproszenia');
      return;
    }
    setInviteEmail('');
    setFeedback(\`Zaproszenie utworzone! Link: \${data.inviteLink}\`);
    await loadWorkspace(orgSlug);
  };

  const openBillingPortal = async () => {
    const res = await fetch(\`/api/orgs/\${orgSlug}/billing/portal\`, {
      method: 'POST',
      headers: authHeaders
    });
    const data = await res.json();
    if (res.ok && data.url) {
      window.location.assign(data.url);
    } else {
      setFeedback(data.error || 'Brak dostępu do portalu rozliczeń.');
    }
  };

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: 24, fontFamily: 'Inter, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1>TeamSync B2B Workspace</h1>
          <label>
            Organizacja:{' '}
            <select value={orgSlug} onChange={(e) => setOrgSlug(e.target.value)}>
              {organizations.map((slug) => (
                <option key={slug} value={slug}>{slug}</option>
              ))}
            </select>
          </label>
        </div>
        <button type="button" onClick={openBillingPortal}>
          Zarządzaj subskrypcją (Stripe)
        </button>
      </header>

      {seats && (
        <section style={{ border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 20 }}>
          <strong>Plan: {seats.plan.toUpperCase()}</strong>
          <p>
            Wykorzystane miejsca: {seats.usedSeats} / {seats.maxSeats} (aktywni: {seats.activeSeats}, zaproszeni: {seats.reservedSeats})
          </p>
          <progress value={seats.usedSeats} max={seats.maxSeats} style={{ width: '100%' }} />
        </section>
      )}

      <section style={{ border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 20 }}>
        <h2>Zaproś członka zespołu</h2>
        <form onSubmit={handleInvite} style={{ display: 'flex', gap: 10 }}>
          <input
            type="email"
            required
            placeholder="anna@firma.pl"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
          />
          <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as 'member' | 'admin')}>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" disabled={seats ? !seats.canInvite : false}>
            Wyślij zaproszenie
          </button>
        </form>
        {feedback && <p role="status">{feedback}</p>}
      </section>

      <section>
        <h2>Projekty organizacji ({projects.length})</h2>
        <ul>
          {projects.map((p) => (
            <li key={p.id}>{p.name} — <em>{p.status}</em></li>
          ))}
        </ul>
      </section>
    </main>
  );
};`
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'Instrukcja konfiguracji i uruchamiania platformy multi-tenant TeamSync.',
      code: `# TeamSync — B2B SaaS Multi-Tenant

Architektura SaaS z twardą izolacją danych przez \`tenant_id\`, systemem ról RBAC (\`owner\`, \`admin\`, \`member\`), limitami miejsc (seat quota) oraz integracją Stripe Billing Portal.

## Uruchomienie

1. Skopiuj \`.env.example\` do \`.env\` i skonfiguruj bazę PostgreSQL oraz klucze Stripe.
2. Utwórz strukturę bazy:
   \`\`\`bash
   psql "$DATABASE_URL" -f database/schema.sql
   \`\`\`
   W lokalnej bazie wykonaj też psql "$DATABASE_URL" -f database/demo.sql. Nagłówek x-user-id służy wyłącznie do nauki. Przed publikacją zastąp go sesją weryfikowaną na serwerze.
3. Zainstaluj zależności i uruchom aplikację:
   \`\`\`bash
   npm install
   npm run dev:server
   npm run dev:client
   \`\`\`

## Bezpieczeństwo Multi-Tenant
- Każde zapytanie SQL filtruje zasoby po \`req.tenant.tenantId\` zweryfikowanym z tabeli \`memberships\`.
- Tokeny zaproszeń są przechowywane w bazie wyłącznie w formie skrótu SHA-256.`
    }
  ],

  // =========================================================================
  // PROJEKT 11: CollabBoard — Realtime Chat & Shared Whiteboard (WebSockets)
  // =========================================================================
  'proj-11': [
    {
      path: 'index.html',
      language: 'html',
      description: 'Dokument główny aplikacji i punkt montowania React.',
      code: `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>CollabBoard</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/client/src/main.tsx"></script>
  </body>
</html>`,
    },
    {
      path: 'client/src/main.tsx',
      language: 'tsx',
      description: 'Uruchomienie interfejsu w przeglądarce.',
      code: `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';

createRoot(document.getElementById('root')!).render(<App />);`,
    },
    {
      path: 'vite.config.ts',
      language: 'typescript',
      description: 'Oddzielny katalog klienta i lokalne proxy API.',
      code: `import { defineConfig } from 'vite';

export default defineConfig({
  build: { outDir: 'dist/client' },
  server: { proxy: { '/api': 'http://localhost:4300' } },
});`,
    },
    {
      path: 'package.json',
      language: 'json',
      description: 'Zależności aplikacji Realtime (Express, Socket.io, Redis Pub/Sub, React 19, Vite).',
      code: `{
  "name": "collabboard-realtime",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev:server": "tsx watch server/src/index.ts",
    "dev:client": "vite",
    "build": "tsc -p tsconfig.json && vite build",
    "start": "node dist/server/src/index.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "ioredis": "^5.4.2",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "socket.io": "^4.8.1",
    "socket.io-client": "^4.8.1"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/node": "^22.10.5",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tsx": "^4.19.2",
    "typescript": "^5.7.3",
    "vite": "^6.0.7"
  }
}`
    },
    {
      path: 'tsconfig.json',
      language: 'json',
      description: 'Konfiguracja TypeScript dla serwera Socket.io oraz klienta React Canvas.',
      code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["server/src/**/*", "client/src/**/*"]
}`
    },
    {
      path: '.env.example',
      language: 'bash',
      description: 'Konfiguracja portu WebSocket, CORS oraz opcjonalnego klastra Redis Pub/Sub.',
      code: `# Środowisko serwera CollabBoard Realtime
NODE_ENV=development
PORT=4300

# Dozwolony adres klienta React dla połączeń CORS oraz WebSocket
CLIENT_ORIGIN=http://localhost:5173

# Opcjonalny adres Redis (gdy niedostępny, aplikacja używa lokalnego magazynu pamięciowego)
REDIS_URL=redis://localhost:6379`
    },
    {
      path: 'server/src/redis/presenceAdapter.ts',
      language: 'typescript',
      description: 'Adapter obecności (Presence) i historii wiadomości wspierający Redis Pub/Sub z bezpiecznym fallbackiem pamięciowym.',
      code: `import { Redis } from 'ioredis';

export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;
  username: string;
  text: string;
  sentAt: string;
}

export interface RoomMember {
  socketId: string;
  userId: string;
  username: string;
}

const MAX_HISTORY = 50;

export class PresenceStore {
  private redis: Redis | null = null;
  private roomsMembers = new Map<string, Map<string, RoomMember>>();
  private roomsHistory = new Map<string, ChatMessage[]>();

  constructor(redisUrl?: string) {
    if (redisUrl) {
      const client = new Redis(redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1 });
      client.connect().then(() => {
        this.redis = client;
        console.log('[CollabBoard] Połączono z Redis Presence Store');
      }).catch(() => {
        console.warn('[CollabBoard] Redis niedostępny — używam lokalnego magazynu pamięciowego');
        client.disconnect();
      });
    }
  }

  async addMember(roomId: string, member: RoomMember): Promise<RoomMember[]> {
    if (!this.roomsMembers.has(roomId)) {
      this.roomsMembers.set(roomId, new Map());
    }
    this.roomsMembers.get(roomId)!.set(member.socketId, member);

    if (this.redis) {
      await this.redis.hset(\`room:\${roomId}:members\`, member.socketId, JSON.stringify(member));
    }
    return this.getMembers(roomId);
  }

  async removeMember(roomId: string, socketId: string): Promise<RoomMember[]> {
    this.roomsMembers.get(roomId)?.delete(socketId);
    if (this.redis) {
      await this.redis.hdel(\`room:\${roomId}:members\`, socketId);
    }
    return this.getMembers(roomId);
  }

  getMembers(roomId: string): RoomMember[] {
    return Array.from(this.roomsMembers.get(roomId)?.values() ?? []);
  }

  async appendMessage(roomId: string, msg: ChatMessage): Promise<void> {
    const list = this.roomsHistory.get(roomId) ?? [];
    list.push(msg);
    if (list.length > MAX_HISTORY) list.shift();
    this.roomsHistory.set(roomId, list);

    if (this.redis) {
      await this.redis.rpush(\`room:\${roomId}:messages\`, JSON.stringify(msg));
      await this.redis.ltrim(\`room:\${roomId}:messages\`, -MAX_HISTORY, -1);
    }
  }

  async getHistory(roomId: string): Promise<ChatMessage[]> {
    if (this.redis) {
      const raw = await this.redis.lrange(\`room:\${roomId}:messages\`, 0, MAX_HISTORY - 1);
      if (raw.length > 0) return raw.map((item) => JSON.parse(item) as ChatMessage);
    }
    return this.roomsHistory.get(roomId) ?? [];
  }

  async close(): Promise<void> {
    if (this.redis) {
      await this.redis.quit();
    }
  }
}`
    },
    {
      path: 'server/src/sockets/collabServer.ts',
      language: 'typescript',
      description: 'Logika pokojów Socket.io: dołączanie, historia 50 wiadomości, wskaźnik pisania, obecność online i synchronizacja rysunków Canvas.',
      code: `import crypto from 'node:crypto';
import { Server, Socket } from 'socket.io';
import { ChatMessage, PresenceStore } from '../redis/presenceAdapter.js';

export interface StrokeSegment {
  roomId: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  width: number;
}

export function attachCollabSocketHandlers(io: Server, store: PresenceStore): void {
  io.on('connection', (socket: Socket) => {
    let activeRoomId: string | null = null;
    let activeUsername = 'Gość';

    socket.on('room:join', async (payload: { roomId: string; userId: string; username: string }) => {
      const roomId = payload.roomId.trim().slice(0, 48);
      if (!roomId) return;

      if (activeRoomId) {
        socket.leave(activeRoomId);
        const remaining = await store.removeMember(activeRoomId, socket.id);
        io.to(activeRoomId).emit('presence:update', remaining);
      }

      activeRoomId = roomId;
      activeUsername = payload.username.trim().slice(0, 32) || 'Gość';
      socket.join(roomId);

      const [members, history] = await Promise.all([
        store.addMember(roomId, {
          socketId: socket.id,
          userId: payload.userId,
          username: activeUsername
        }),
        store.getHistory(roomId)
      ]);

      socket.emit('chat:history', history);
      io.to(roomId).emit('presence:update', members);
    });

    socket.on('chat:message', async (payload: { roomId: string; userId: string; text: string }) => {
      const cleanText = payload.text.trim().slice(0, 1000);
      if (!cleanText || !activeRoomId) return;

      const message: ChatMessage = {
        id: crypto.randomUUID(),
        roomId: activeRoomId,
        userId: payload.userId,
        username: activeUsername,
        text: cleanText,
        sentAt: new Date().toISOString()
      };

      await store.appendMessage(activeRoomId, message);
      io.to(activeRoomId).emit('chat:message', message);
    });

    socket.on('chat:typing', (isTyping: boolean) => {
      if (!activeRoomId) return;
      socket.to(activeRoomId).emit('chat:typing', {
        username: activeUsername,
        isTyping: Boolean(isTyping)
      });
    });

    socket.on('canvas:stroke', (stroke: StrokeSegment) => {
      if (!activeRoomId || stroke.roomId !== activeRoomId) return;
      socket.to(activeRoomId).emit('canvas:stroke', {
        ...stroke,
        width: Math.min(24, Math.max(1, Number(stroke.width) || 3))
      });
    });

    socket.on('canvas:clear', () => {
      if (!activeRoomId) return;
      io.to(activeRoomId).emit('canvas:clear');
    });

    socket.on('disconnect', async () => {
      if (!activeRoomId) return;
      const members = await store.removeMember(activeRoomId, socket.id);
      io.to(activeRoomId).emit('presence:update', members);
    });
  });
}`
    },
    {
      path: 'server/src/index.ts',
      language: 'typescript',
      description: 'Serwer HTTP + Express + Socket.io z endpointem /health oraz eleganckim zamykaniem SIGTERM.',
      code: `import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { PresenceStore } from './redis/presenceAdapter.js';
import { attachCollabSocketHandlers } from './sockets/collabServer.js';

const app = express();
const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin }));
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'collabboard-realtime', uptimeSec: Math.round(process.uptime()) });
});

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin, methods: ['GET', 'POST'] },
  pingInterval: 20000,
  pingTimeout: 10000
});

const presenceStore = new PresenceStore(process.env.REDIS_URL);
attachCollabSocketHandlers(io, presenceStore);

const PORT = Number(process.env.PORT || 4300);
httpServer.listen(PORT, () => {
  console.log(\`[CollabBoard] WebSocket server nasłuchuje na porcie \${PORT}\`);
});

async function shutdown() {
  console.log('[CollabBoard] Zamykanie serwera...');
  io.close();
  await presenceStore.close();
  httpServer.close(() => process.exit(0));
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);`
    },
    {
      path: 'client/src/canvas/SharedCanvas.tsx',
      language: 'tsx',
      description: 'Współdzielona tablica HTML5 Canvas z wyborem koloru, grubości pędzla, czyszczeniem i synchronizacją przez Socket.io.',
      code: `import React, { useEffect, useRef, useState } from 'react';
import { Socket } from 'socket.io-client';

interface StrokePayload {
  roomId: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  width: number;
}

interface SharedCanvasProps {
  socket: Socket;
  roomId: string;
}

export const SharedCanvas: React.FC<SharedCanvasProps> = ({ socket, roomId }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [color, setColor] = useState('#38bdf8');
  const [brushWidth, setBrushWidth] = useState(4);

  const drawSegment = (seg: Omit<StrokePayload, 'roomId'>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = seg.color;
    ctx.lineWidth = seg.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(seg.x0, seg.y0);
    ctx.lineTo(seg.x1, seg.y1);
    ctx.stroke();
  };

  useEffect(() => {
    const onStroke = (stroke: StrokePayload) => drawSegment(stroke);
    const onClear = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    socket.on('canvas:stroke', onStroke);
    socket.on('canvas:clear', onClear);
    return () => {
      socket.off('canvas:stroke', onStroke);
      socket.off('canvas:clear', onClear);
    };
  }, [socket]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    lastPointRef.current = getCoords(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPointRef.current) return;
    const next = getCoords(e);
    const seg = {
      x0: lastPointRef.current.x,
      y0: lastPointRef.current.y,
      x1: next.x,
      y1: next.y,
      color,
      width: brushWidth
    };
    drawSegment(seg);
    socket.emit('canvas:stroke', { roomId, ...seg });
    lastPointRef.current = next;
  };

  const stopDrawing = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
        <label>
          Kolor: <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        </label>
        <label>
          Grubość ({brushWidth}px):
          <input
            type="range"
            min={1}
            max={16}
            value={brushWidth}
            onChange={(e) => setBrushWidth(Number(e.target.value))}
          />
        </label>
        <button type="button" onClick={() => socket.emit('canvas:clear')}>
          Wyczyść tablicę
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={720}
        height={440}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDrawing}
        onPointerLeave={stopDrawing}
        style={{ background: '#0f172a', borderRadius: 12, border: '1px solid #334155', touchAction: 'none' }}
      />
    </div>
  );
};`
    },
    {
      path: 'client/src/App.tsx',
      language: 'tsx',
      description: 'Główny widok CollabBoard: wybór pokoju, lista użytkowników online, czat na żywo ze wskaźnikiem pisania i SharedCanvas.',
      code: `import React, { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { SharedCanvas } from './canvas/SharedCanvas.js';

interface ChatMessage {
  id: string;
  username: string;
  text: string;
  sentAt: string;
}

interface RoomMember {
  socketId: string;
  username: string;
}

const ROOMS = ['architecture', 'frontend-sprint', 'design-review'];

export default function App() {
  const socket = useMemo(() => io('http://localhost:4300', { autoConnect: true }), []);
  const [userId] = useState(() => crypto.randomUUID());
  const [username, setUsername] = useState('Dev_' + Math.floor(100 + Math.random() * 900));
  const [roomId, setRoomId] = useState(ROOMS[0]);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const join = () => socket.emit('room:join', { roomId, userId, username });
    join();
    socket.on('connect', join);
    socket.on('chat:history', (history: ChatMessage[]) => setMessages(history));
    socket.on('chat:message', (msg: ChatMessage) => setMessages((prev) => [...prev, msg]));
    socket.on('presence:update', (list: RoomMember[]) => setMembers(list));
    socket.on('chat:typing', (evt: { username: string; isTyping: boolean }) => {
      setTypingUser(evt.isTyping ? evt.username : null);
    });

    return () => {
      socket.off('connect', join);
      socket.off('chat:history');
      socket.off('chat:message');
      socket.off('presence:update');
      socket.off('chat:typing');
    };
  }, [socket, roomId, userId, username]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    socket.emit('chat:message', { roomId, userId, text: draft });
    socket.emit('chat:typing', false);
    setDraft('');
  };

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: 20, fontFamily: 'Inter, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1>CollabBoard Realtime</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <input value={username} onChange={(e) => setUsername(e.target.value)} aria-label="Nazwa użytkownika" />
          <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            {ROOMS.map((r) => <option key={r} value={r}>#{r}</option>)}
          </select>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        <SharedCanvas socket={socket} roomId={roomId} />

        <aside style={{ border: '1px solid #334155', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <strong>Online w #{roomId} ({members.length})</strong>
          <div style={{ fontSize: 13 }}>{members.map((m) => m.username).join(', ')}</div>

          <div style={{ flex: 1, minHeight: 280, maxHeight: 320, overflowY: 'auto', borderTop: '1px solid #334155', paddingTop: 8 }}>
            {messages.map((m) => (
              <div key={m.id} style={{ marginBottom: 6 }}>
                <strong>{m.username}:</strong> {m.text}
              </div>
            ))}
          </div>

          {typingUser && <small>{typingUser} pisze...</small>}

          <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8 }}>
            <input
              value={draft}
              placeholder="Napisz wiadomość..."
              onChange={(e) => {
                setDraft(e.target.value);
                socket.emit('chat:typing', e.target.value.length > 0);
              }}
              style={{ flex: 1 }}
            />
            <button type="submit">Wyślij</button>
          </form>
        </aside>
      </div>
    </div>
  );
}`
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'Dokumentacja uruchomienia aplikacji CollabBoard i skalowania z Redis.',
      code: `# CollabBoard — Realtime Chat & Shared Whiteboard

Aplikacja czasu rzeczywistego oparta o Socket.io, HTML5 Canvas oraz opcjonalny Redis Presence Store.

## Uruchomienie

1. Skopiuj \`.env.example\` do \`.env\`.
2. Zainstaluj pakiety:
   \`\`\`bash
   npm install
   \`\`\`
3. Uruchom serwer WebSocket oraz klienta React:
   \`\`\`bash
   npm run dev:server
   npm run dev:client
   \`\`\`
4. Otwórz aplikację w dwóch kartach przeglądarki, wybierz ten sam pokój i sprawdź synchronizację rysunków, czatu oraz obecności online.`
    }
  ],

  // =========================================================================
  // PROJEKT 12: Capstone Full Stack Production App (Docker + Nginx + CI/CD)
  // =========================================================================
  'proj-12': [
    {
      path: 'index.html',
      language: 'html',
      description: 'Dokument główny aplikacji i punkt montowania React.',
      code: `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Capstone</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/client/src/main.tsx"></script>
  </body>
</html>`,
    },
    {
      path: 'client/src/main.tsx',
      language: 'tsx',
      description: 'Uruchomienie interfejsu w przeglądarce.',
      code: `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';

createRoot(document.getElementById('root')!).render(<App />);`,
    },
    {
      path: 'vite.config.ts',
      language: 'typescript',
      description: 'Oddzielny katalog klienta i lokalne proxy API.',
      code: `import { defineConfig } from 'vite';

export default defineConfig({
  build: { outDir: 'dist/client' },
  server: { proxy: { '/api': 'http://localhost:8080' } },
});`,
    },
    {
      path: 'prisma/migrations/0001_init/migration.sql',
      language: 'sql',
      description: 'Początkowa struktura bazy PostgreSQL.',
      code: `-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ItemStatus" AS ENUM ('DRAFT', 'IN_PROGRESS', 'DEPLOYED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkspaceItem" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "status" "ItemStatus" NOT NULL DEFAULT 'DRAFT',
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkspaceItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "targetId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "WorkspaceItem_ownerId_status_idx" ON "WorkspaceItem"("ownerId", "status");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "WorkspaceItem" ADD CONSTRAINT "WorkspaceItem_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

`,
    },
    {
      path: 'package-lock.json',
      language: 'json',
      description: 'Wersje zależności instalowane przez npm ci.',
      code: `{
  "name": "capstone-fullstack-production",
  "version": "1.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "capstone-fullstack-production",
      "version": "1.0.0",
      "dependencies": {
        "@prisma/client": "^6.2.1",
        "bcryptjs": "^2.4.3",
        "cors": "^2.8.5",
        "dotenv": "^16.4.7",
        "express": "^4.21.2",
        "helmet": "^8.0.0",
        "jsonwebtoken": "^9.0.2",
        "prisma": "^6.2.1",
        "react": "^19.0.0",
        "react-dom": "^19.0.0",
        "zod": "^3.24.1"
      },
      "devDependencies": {
        "@types/bcryptjs": "^2.4.6",
        "@types/cors": "^2.8.17",
        "@types/express": "^5.0.0",
        "@types/jsonwebtoken": "^9.0.7",
        "@types/node": "^22.10.5",
        "@types/react": "^19.0.0",
        "@types/react-dom": "^19.0.0",
        "tsx": "^4.19.2",
        "typescript": "^5.7.3",
        "vite": "^6.0.7"
      }
    },
    "node_modules/@esbuild/aix-ppc64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.28.2.tgz",
      "integrity": "sha512-XExcO+dvLKvVtNTibSTBej1NCAbaGhWn9Ww1ZPx80qsahhPFe/8jgWP0IchNe0F3HwkU7n8ejhH8bjonqht8mQ==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "aix"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.28.2.tgz",
      "integrity": "sha512-kXXoiPVVGQcnIYGOeaovwOURpniDBpSq4A03qkQ+BMQqtGG6HYap3xne9C1O1yo4TR3qxlCX5IqqmX6fFo2Lqg==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.28.2.tgz",
      "integrity": "sha512-5YfKeeI8qWfBZIX+u2xZC3Zlb3Os/gLS2sbEKM+I4ZOcsWmHS2WLysCcQZDAFRslDUU5Oiq44gf6PYN1vGwG5A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.28.2.tgz",
      "integrity": "sha512-O387ite7SzUyCcy3JQX4P4bLtEA7bLLkx+esve5JHnyYfNTxcVpXZo9jhdB0lTKN44gztELTdU7nS8Nr16Fs1Q==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.28.2.tgz",
      "integrity": "sha512-n4KqkOQrraxHJcgjM1RvwbigfQKIKJVpM7xp+KsxiyUSrRdIXnt73VhrPAx0fV44hgfmIVKjxMN9J1t5jySVkw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.28.2.tgz",
      "integrity": "sha512-uq6suIWYP37qzGddBKPw5QEQPi6HiLGsO7UmkpfyaYNQ3D+rN6w6WfwH+nuqcGXWvawGwxOEroO4YGnFh95azw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.28.2.tgz",
      "integrity": "sha512-n+I0BTSRIoy+d6RPKnEVwql5UwBJolytvY4mAOIEJorKlqgPII8ix6slVVrfZ5Tnj7glIZvloylbB/EJPMWEXw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.28.2.tgz",
      "integrity": "sha512-78XJTJkvPs0kz2w61301PJjXl4g7q3JqiYMZ/M/yVI73EHBrCRTgkhu9oqG7vPqq+a/yadEW8aD+agKlk5xrmg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.28.2.tgz",
      "integrity": "sha512-XlDnu2q5yoqems+xay6wSAcg9DDD7K9RLKZEBOMZm3ckNpJBvOX20tSfby8KfrrhINDyv9V2YVZKY/SpoGJI8w==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.28.2.tgz",
      "integrity": "sha512-pW4AC0P3it8c7do9MVM4p51FzHzdM/TZrerurgRcHJ2WTa1VQ1CIq18xncfpBJw4ojkiZZrKW2yIBWBP92j6Ug==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ia32": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.28.2.tgz",
      "integrity": "sha512-CYbnj78HsIeA+DhgUKgFCfvNsTHFhMMrinUrMZpDXJXKN8T3XViTZ/+wtHeVxEWY8ewSzTFN+nRmSwO2tZaLUQ==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-loong64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.28.2.tgz",
      "integrity": "sha512-buwkd8nsph4R+ajRvw0qM5Hja/TXQow3ptzWO2EbG/cqcIkHloRrdlBtQlshyYGTNFvfkfJ5tpPLVkY4DtsPfQ==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-mips64el": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.28.2.tgz",
      "integrity": "sha512-ZVykbDyk7519VwiNb9Lcj9m8XM6v5V9uKPvrEMkkEedVewf+0itkhahp4HDpgERXhwLRpWFypsGbG/J8s0QjJA==",
      "cpu": [
        "mips64el"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ppc64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.28.2.tgz",
      "integrity": "sha512-CAXl+Dtd9UUuJd8pKKdwh6MLm3MUMiqMPmhZ3tTSXPqfyQ3vDl6R5hZdZ/kYojK4ofXtdfSv1tFq8XzWx3heNQ==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-riscv64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.28.2.tgz",
      "integrity": "sha512-GeXCej4IQtU1B+QlDV8W/RRvbzI3O/Stss+/bCXv4lZls5WGRtu2a+3JkA3i4qIUlMXpcHebWpF8AkJhATowuA==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-s390x": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.28.2.tgz",
      "integrity": "sha512-3H1weTYZPxt/WOhByszQZybS9w5lKzUn1FDMsgEChbHWQwHYQQRfBxgCcZvPhjHfKyJjIievvMmEUawJrdY9Dg==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.28.2.tgz",
      "integrity": "sha512-4xTZr1FUmSoQW4XIWmit3tzQrUTZM+N3P0XV8xROKYF50XfI7xeO90+1bZvNwxIufQ9hDQVRJH5YhgPVF8A/HQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-arm64/-/netbsd-arm64-0.28.2.tgz",
      "integrity": "sha512-sSATRjPeDBg3pdgHoQfoYBob11Kk1FGa9lui5RIHZCoCkJa9QKlvl3/vKz2usCmYYjs7ymJR/2Nnsqe+Hjt5nw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.28.2.tgz",
      "integrity": "sha512-lqnzCV+mM0gIADaKihiCg6ifgfU2L3h5E33rNQBN1Y4MaVGnzryzmvvf7UHxprpQdE8hpqLolJ9Rl+SkIRDpyw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-arm64/-/openbsd-arm64-0.28.2.tgz",
      "integrity": "sha512-AL2qJILH7lNjrDmCQDvdxMfAUIv8KMNZOvrwAQ8i8//ntL9FflhOyMJ8OZSMBb8/AWXe3/5v5S20y3zCoZWKoQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.28.2.tgz",
      "integrity": "sha512-QtiuPytchRyC4rwUKhexJdQKvDuZ6hWloi3igqPQNUJCS1/v9EiO3UTOXR6A3FoMo4fnAKbWJdqaIwhOzh8qEw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openharmony-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openharmony-arm64/-/openharmony-arm64-0.28.2.tgz",
      "integrity": "sha512-WkhYDmpTjLvGlScA1rwjRUmhl4k8oXR3cIbtqWmELgU/dFeHHlEllxDvdWcNJV9rbzCexB5vz8gtNewWLgCT7Q==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/sunos-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.28.2.tgz",
      "integrity": "sha512-GPMSkTOtMnv2U2F8gxe4Io6qmVs+YKyp832Etqqxr0hFngmXQ3rzwytelm3GIn7T4VviRUlf3sOgBOiTdvaf7g==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "sunos"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.28.2.tgz",
      "integrity": "sha512-PIhhEkE9uPBleRBrQEJpUn7MBnibZzbGzYWPmY3x+YoVg/95zbjB4CxPPOQ8l5tYYM4mMaCthF8/1DIfBQQyWQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-ia32": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.28.2.tgz",
      "integrity": "sha512-YmJbfTlvU7Sdn9BB+4PRES4oB6pxgS37MAONj+hBr/cpXS1aBPKXxNnDbu+QCWPj0o9dgyxeq79g6c5P8KeuYA==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.28.2.tgz",
      "integrity": "sha512-5ebpxr3nWMzrL/rnUI755Jkuee0bHL/Gq0WTF9lvcpv73wAp5eu8MfBUgWK9bhWvZjj7yX8etf/8tI8Ney695g==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@prisma/client": {
      "version": "6.19.3",
      "resolved": "https://registry.npmjs.org/@prisma/client/-/client-6.19.3.tgz",
      "integrity": "sha512-mKq3jQFhjvko5LTJFHGilsuQs+W+T3Gm451NzuTDGQxwCzwXHYnIu2zGkRoW+Exq3Rob7yp2MfzSrdIiZVhrBg==",
      "hasInstallScript": true,
      "license": "Apache-2.0",
      "engines": {
        "node": ">=18.18"
      },
      "peerDependencies": {
        "prisma": "*",
        "typescript": ">=5.1.0"
      },
      "peerDependenciesMeta": {
        "prisma": {
          "optional": true
        },
        "typescript": {
          "optional": true
        }
      }
    },
    "node_modules/@prisma/config": {
      "version": "6.19.3",
      "resolved": "https://registry.npmjs.org/@prisma/config/-/config-6.19.3.tgz",
      "integrity": "sha512-CBPT44BjlQxEt8kiMEauji2WHTDoVBOKl7UlewXmUgBPnr/oPRZC3psci5chJnYmH0ivEIog2OU9PGWoki3DLQ==",
      "license": "Apache-2.0",
      "dependencies": {
        "c12": "3.1.0",
        "deepmerge-ts": "7.1.5",
        "effect": "3.21.0",
        "empathic": "2.0.0"
      }
    },
    "node_modules/@prisma/debug": {
      "version": "6.19.3",
      "resolved": "https://registry.npmjs.org/@prisma/debug/-/debug-6.19.3.tgz",
      "integrity": "sha512-ljkJ+SgpXNktLG0Q/n4JGYCkKf0f8oYLyjImS2I8e2q2WCfdRRtWER062ZV/ixaNP2M2VKlWXVJiGzZaUgbKZw==",
      "license": "Apache-2.0"
    },
    "node_modules/@prisma/engines": {
      "version": "6.19.3",
      "resolved": "https://registry.npmjs.org/@prisma/engines/-/engines-6.19.3.tgz",
      "integrity": "sha512-RSYxtlYFl5pJ8ZePgMv0lZ9IzVCOdTPOegrs2qcbAEFrBI1G33h6wyC9kjQvo0DnYEhEVY0X4LsuFHXLKQk88g==",
      "hasInstallScript": true,
      "license": "Apache-2.0",
      "dependencies": {
        "@prisma/debug": "6.19.3",
        "@prisma/engines-version": "7.1.1-3.c2990dca591cba766e3b7ef5d9e8a84796e47ab7",
        "@prisma/fetch-engine": "6.19.3",
        "@prisma/get-platform": "6.19.3"
      }
    },
    "node_modules/@prisma/engines-version": {
      "version": "7.1.1-3.c2990dca591cba766e3b7ef5d9e8a84796e47ab7",
      "resolved": "https://registry.npmjs.org/@prisma/engines-version/-/engines-version-7.1.1-3.c2990dca591cba766e3b7ef5d9e8a84796e47ab7.tgz",
      "integrity": "sha512-03bgb1VD5gvuumNf+7fVGBzfpJPjmqV423l/WxsWk2cNQ42JD0/SsFBPhN6z8iAvdHs07/7ei77SKu7aZfq8bA==",
      "license": "Apache-2.0"
    },
    "node_modules/@prisma/fetch-engine": {
      "version": "6.19.3",
      "resolved": "https://registry.npmjs.org/@prisma/fetch-engine/-/fetch-engine-6.19.3.tgz",
      "integrity": "sha512-tKtl/qco9Nt7LU5iKhpultD8O4vMCZcU2CHjNTnRrL1QvSUr5W/GcyFPjNL87GtRrwBc7ubXXD9xy4EvLvt8JA==",
      "license": "Apache-2.0",
      "dependencies": {
        "@prisma/debug": "6.19.3",
        "@prisma/engines-version": "7.1.1-3.c2990dca591cba766e3b7ef5d9e8a84796e47ab7",
        "@prisma/get-platform": "6.19.3"
      }
    },
    "node_modules/@prisma/get-platform": {
      "version": "6.19.3",
      "resolved": "https://registry.npmjs.org/@prisma/get-platform/-/get-platform-6.19.3.tgz",
      "integrity": "sha512-xFj1VcJ1N3MKooOQAGO0W5tsd0W2QzIvW7DD7c/8H14Zmp4jseeWAITm+w2LLoLrlhoHdPPh0NMZ8mfL6puoHA==",
      "license": "Apache-2.0",
      "dependencies": {
        "@prisma/debug": "6.19.3"
      }
    },
    "node_modules/@rollup/rollup-android-arm-eabi": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-arm-eabi/-/rollup-android-arm-eabi-4.70.2.tgz",
      "integrity": "sha512-t2ZuK7AkeKqvSJFy2O48RnHVSCap7dx8B6F4WX31qNixIzjA5W/6y8biD/TYzQIUS1RGXULS9aN/QTladNYvBg==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ]
    },
    "node_modules/@rollup/rollup-android-arm64": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-arm64/-/rollup-android-arm64-4.70.2.tgz",
      "integrity": "sha512-jP0PcyRFimL5Nk7IUIfskwJUUTA27laEKbt354EEfr9kekXYK+0UbNdwlBDiyGjiU/ZGZ15ojlfnWxGwdko6DQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ]
    },
    "node_modules/@rollup/rollup-android-x64": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-x64/-/rollup-android-x64-4.70.2.tgz",
      "integrity": "sha512-oRZrsnMrE5a0kiXKpuPkHdRfyh+w/3hskWqBqkNeMHzfl8nclIro65G8qPaeOC/wAY6m7XyY05KqKB5jqVEM9g==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ]
    },
    "node_modules/@rollup/rollup-darwin-arm64": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-darwin-arm64/-/rollup-darwin-arm64-4.70.2.tgz",
      "integrity": "sha512-SSb71kxLAJB3Vn7Va5DMkviXTWlUbpHIyzC3LsEbogNpmfPTXQ1REyUWvBVDi39R5Qic0OuVvGnJolvFDkTEgw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ]
    },
    "node_modules/@rollup/rollup-darwin-x64": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-darwin-x64/-/rollup-darwin-x64-4.70.2.tgz",
      "integrity": "sha512-rMqxfwXSb40YaUaK4hdLjHqueQ2l318ZZiqkpLF34jsLVEsFtEvqxaQd9FLIEQOn5tXbJq4stCHlIzwIectQGA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ]
    },
    "node_modules/@rollup/rollup-freebsd-arm64": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-freebsd-arm64/-/rollup-freebsd-arm64-4.70.2.tgz",
      "integrity": "sha512-k0cnYvbz44PjXrw14S1+4Q6qaEkYVo3XA6udL/OEh20g4lYA36E7KHeuOz4BNocfXgoj6Bj4tfTQ2xjBcN9d3w==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ]
    },
    "node_modules/@rollup/rollup-freebsd-x64": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-freebsd-x64/-/rollup-freebsd-x64-4.70.2.tgz",
      "integrity": "sha512-F+yoIX6eYyAaNVq36UxCsl8U836xPPUKhtWzkMRVn6NJ3S0ayjoLk6/ulHt+tcLHnTTjjq6N41Cct/Xjt4OR3w==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm-gnueabihf": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm-gnueabihf/-/rollup-linux-arm-gnueabihf-4.70.2.tgz",
      "integrity": "sha512-bNdH6+RTsUWe/VvRyllqLPaCR4yTe9IDRGRCghmOG+DU6AB8GoDmKzXk1ubX7mflMg+RrJac4lEfo2jtESvO6Q==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm-musleabihf": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm-musleabihf/-/rollup-linux-arm-musleabihf-4.70.2.tgz",
      "integrity": "sha512-8/i0QBmJPpo7ra6G+qrT1wonA6VOwlSLrco6omUAkO/t7h26KBt+QY8EJ+rkjl3abZXv+VepFFlDpIMPQpOz4w==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm64-gnu": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm64-gnu/-/rollup-linux-arm64-gnu-4.70.2.tgz",
      "integrity": "sha512-7N0oODcfehRXWASTezdL9XyuhWW5i1r8oLXF35NjzZQ6ZN5ibLl6LhXXdWBp7c+HjHk/NX8I2KBNYeNC6CbN1g==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm64-musl": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm64-musl/-/rollup-linux-arm64-musl-4.70.2.tgz",
      "integrity": "sha512-Et8LnMUk04f8yTmr/KRFb0oLdvXGWdgvX9Q5irj9DjSfTYskxNKL4pGGFyjixvEwliGfa9xV+MwLTnBLZWIYLA==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-loong64-gnu": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-loong64-gnu/-/rollup-linux-loong64-gnu-4.70.2.tgz",
      "integrity": "sha512-lX8bDV1bXTnlcPfH8pNFsUQA1Tvv2I3tT4955LIfbeGOULC94YghMRX0QOggCLsMih/CrJ9iGX48GTHCdbGJTA==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-loong64-musl": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-loong64-musl/-/rollup-linux-loong64-musl-4.70.2.tgz",
      "integrity": "sha512-c6LMfmO1YWzVUH7UYVuvDlwHwTa6viSp8oANofp/Dj/0/5r4qwGpoBMeIA8+aM3tKkigCHSj8VXud8LiLwfEdA==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-ppc64-gnu": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-ppc64-gnu/-/rollup-linux-ppc64-gnu-4.70.2.tgz",
      "integrity": "sha512-hJplgP3RF5eHYL7KiXfbWifJLkKps6Pu520lW8BzAtXlbzjf0IieSwOeF6ox9vrvJNfmwLoWcoc3rOTgKvT+qA==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-ppc64-musl": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-ppc64-musl/-/rollup-linux-ppc64-musl-4.70.2.tgz",
      "integrity": "sha512-DRilJxV94TEQrSQffjjlW/KlgTjkQULqAp2cxhqgXgfm7Mhzy6KpKIsDMLBkKscbvFo/PQH5TUsSZqlPna478g==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-riscv64-gnu": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-riscv64-gnu/-/rollup-linux-riscv64-gnu-4.70.2.tgz",
      "integrity": "sha512-x/Ue14TIOJmUvggQ+feDEqqgl/8ZW6gxyu7O4SU8hepVTQxdOzDh2ZQ5UVPtnKW7V1I9ht2Wkj8byq9r6rOmZw==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-riscv64-musl": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-riscv64-musl/-/rollup-linux-riscv64-musl-4.70.2.tgz",
      "integrity": "sha512-3Taz86JM+x34Zf+BJuPHRwMYLJCjaGDlF3gJ9LbX0xnkccKnEyKXbdqkBED77ycb+PRzJ+S69dupqXafjA6ofg==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-s390x-gnu": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-s390x-gnu/-/rollup-linux-s390x-gnu-4.70.2.tgz",
      "integrity": "sha512-da6V4yX6vkGnOc+WoXzUeM4iRegANMay6avayeqbJpollnFjtZP7B5yJ5t1uf8XOW92dy123qY2p+HSqIN9qYA==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-x64-gnu": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-x64-gnu/-/rollup-linux-x64-gnu-4.70.2.tgz",
      "integrity": "sha512-CSinGpzV571qR8QVGzfWCcI2HTuy6iIA/xyJslHbaG10Cv4nD7aGklxLwJNozEmE6kxe2zPsKp1MC2HTW73meA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-x64-musl": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-x64-musl/-/rollup-linux-x64-musl-4.70.2.tgz",
      "integrity": "sha512-uhtiRvJqcPLps5d/TvZYrABzf4ZRmJf3iTxy5cvTK1PtoQpGQ6EWiYobTEDm1eeCV9JkUbw/aP4hnH1fgbQDMA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-openbsd-x64": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-openbsd-x64/-/rollup-openbsd-x64-4.70.2.tgz",
      "integrity": "sha512-Bza72d37IuR+udHsNpFsWkKbN5p1/31F7+TGNs5hTaEs1WUMz/eqiOqE1biRbN3UI6aFwTlEhzimm1zBPbV/1Q==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ]
    },
    "node_modules/@rollup/rollup-openharmony-arm64": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-openharmony-arm64/-/rollup-openharmony-arm64-4.70.2.tgz",
      "integrity": "sha512-GvguwhdgW8jvTalttw70lDBA9Jtv3QFtx0jwuXVBVE9OlWYsF11ZruXzt0+3sGvYvoO6+cpHUyf3NuZrQOMw2w==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ]
    },
    "node_modules/@rollup/rollup-win32-arm64-msvc": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-arm64-msvc/-/rollup-win32-arm64-msvc-4.70.2.tgz",
      "integrity": "sha512-TtDhsLymrOifQgi/U36WI2R0wJp9/HghVfOu8C/OV8VB3Ovx3vhZ3DkZjk+oSzI7e43tO17TMyAFfHiQaBpWHg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-ia32-msvc": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-ia32-msvc/-/rollup-win32-ia32-msvc-4.70.2.tgz",
      "integrity": "sha512-ZAAaW6BzCpQsd40K9e3cxkIpFlg/3wu55CY4RKyzeDz59ZyWO/oLfkS93H6Bsu93EBIc5a4cz6GE6stoAYf4gQ==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-x64-gnu": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-x64-gnu/-/rollup-win32-x64-gnu-4.70.2.tgz",
      "integrity": "sha512-HkIOZn435tTnyQBjlXojU32zLcbX+AWOag/t0qezkcOgoSuh5MH3R0dZha1wp9TSFizyq4L2lPij/BlUvaDz9A==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-x64-msvc": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-x64-msvc/-/rollup-win32-x64-msvc-4.70.2.tgz",
      "integrity": "sha512-X7FT0rNtt+BsMBV4A3pIK2TRbyfS1LwslTz0qw7cThJ4FUQntijz4DdMpFHE+Xf3bs+L+v1wofO59bSFCNDvHA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@standard-schema/spec": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/@standard-schema/spec/-/spec-1.1.0.tgz",
      "integrity": "sha512-l2aFy5jALhniG5HgqrD6jXLi/rUWrKvqN/qJx6yoJsgKhblVd+iqqU4RCXavm/jPityDo5TCvKMnpjKnOriy0w==",
      "license": "MIT"
    },
    "node_modules/@types/bcryptjs": {
      "version": "2.4.6",
      "resolved": "https://registry.npmjs.org/@types/bcryptjs/-/bcryptjs-2.4.6.tgz",
      "integrity": "sha512-9xlo6R2qDs5uixm0bcIqCeMCE6HiQsIyel9KQySStiyqNl2tnj2mP3DX1Nf56MD6KMenNNlBBsy3LJ7gUEQPXQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/body-parser": {
      "version": "2.2.0",
      "resolved": "https://registry.npmjs.org/@types/body-parser/-/body-parser-2.2.0.tgz",
      "integrity": "sha512-2xqOfKcCjEVvPzOqRa3Db4+CzY45+urO0ib+EvtV5G8z2SRhjVsEI8C6fXZjd0gLEszk27Z3UTpSgTI5Nh5QTg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/connect": "*",
        "@types/node": "*"
      }
    },
    "node_modules/@types/connect": {
      "version": "3.4.38",
      "resolved": "https://registry.npmjs.org/@types/connect/-/connect-3.4.38.tgz",
      "integrity": "sha512-K6uROf1LD88uDQqJCktA4yzL1YYAK6NgfsI0v/mTgyPKWsX1CnJ0XPSDhViejru1GcRkLWb8RlzFYJRqGUbaug==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/node": "*"
      }
    },
    "node_modules/@types/cors": {
      "version": "2.8.19",
      "resolved": "https://registry.npmjs.org/@types/cors/-/cors-2.8.19.tgz",
      "integrity": "sha512-mFNylyeyqN93lfe/9CSxOGREz8cpzAhH+E93xJ4xWQf62V8sQ/24reV2nyzUWM6H6Xji+GGHpkbLe7pVoUEskg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/node": "*"
      }
    },
    "node_modules/@types/estree": {
      "version": "1.0.11",
      "resolved": "https://registry.npmjs.org/@types/estree/-/estree-1.0.11.tgz",
      "integrity": "sha512-YBdNe5JcjYR0sPhJW1QIeRCmI11YhYvaRuGCs9+WCeTTb+Yhb2BE2XMe5/wAqF10FK5g3+q1PDhQABfT7aX0gg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/express": {
      "version": "5.0.6",
      "resolved": "https://registry.npmjs.org/@types/express/-/express-5.0.6.tgz",
      "integrity": "sha512-sKYVuV7Sv9fbPIt/442koC7+IIwK5olP1KWeD88e/idgoJqDm3JV/YUiPwkoKK92ylff2MGxSz1CSjsXelx0YA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/body-parser": "*",
        "@types/express-serve-static-core": "^5.0.0",
        "@types/serve-static": "^2"
      }
    },
    "node_modules/@types/express-serve-static-core": {
      "version": "5.1.4",
      "resolved": "https://registry.npmjs.org/@types/express-serve-static-core/-/express-serve-static-core-5.1.4.tgz",
      "integrity": "sha512-T/lMumr9/Yx2lI/3BC+YlMB3MZe8wo61wqsANks61vsrvscX+knG8CFp1XLWEHOqGVyPEBCsMqu81u/sO2iJZA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/node": "*",
        "@types/qs": "*",
        "@types/range-parser": "*",
        "@types/send": "*"
      }
    },
    "node_modules/@types/http-errors": {
      "version": "2.0.5",
      "resolved": "https://registry.npmjs.org/@types/http-errors/-/http-errors-2.0.5.tgz",
      "integrity": "sha512-r8Tayk8HJnX0FztbZN7oVqGccWgw98T/0neJphO91KkmOzug1KkofZURD4UaD5uH8AqcFLfdPErnBod0u71/qg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/jsonwebtoken": {
      "version": "9.0.10",
      "resolved": "https://registry.npmjs.org/@types/jsonwebtoken/-/jsonwebtoken-9.0.10.tgz",
      "integrity": "sha512-asx5hIG9Qmf/1oStypjanR7iKTv0gXQ1Ov/jfrX6kS/EO0OFni8orbmGCn0672NHR3kXHwpAwR+B368ZGN/2rA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/ms": "*",
        "@types/node": "*"
      }
    },
    "node_modules/@types/ms": {
      "version": "2.1.0",
      "resolved": "https://registry.npmjs.org/@types/ms/-/ms-2.1.0.tgz",
      "integrity": "sha512-GsCCIZDE/p3i96vtEqx+7dBUGXrc7zeSK3wwPHIaRThS+9OhWIXRqzs4d6k1SVU8g91DrNRWxWUGhp5KXQb2VA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/node": {
      "version": "22.20.8",
      "resolved": "https://registry.npmjs.org/@types/node/-/node-22.20.8.tgz",
      "integrity": "sha512-HIbu2jGjtyPQptTmB/D/rtGXwdz5ZRxQ9AkMJCT/t7jNNg/+91X+pOBGV9/PC1Qt78QXrnptUfkssoDQyWgsAA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "undici-types": "~6.21.0"
      }
    },
    "node_modules/@types/qs": {
      "version": "6.15.1",
      "resolved": "https://registry.npmjs.org/@types/qs/-/qs-6.15.1.tgz",
      "integrity": "sha512-GZHUBZR9hckSUhrxmp1nG6NwdpM9fCunJwyThLW1X3AyHgd9IlHb6VANpQQqDr2o/qQp6McZ3y/IA2rVzKzSbw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/range-parser": {
      "version": "1.2.7",
      "resolved": "https://registry.npmjs.org/@types/range-parser/-/range-parser-1.2.7.tgz",
      "integrity": "sha512-hKormJbkJqzQGhziax5PItDUTMAM9uE2XXQmM37dyd4hVM+5aVl7oVxMVUiVQn2oCQFN/LKCZdvSM0pFRqbSmQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/react": {
      "version": "19.3.3",
      "resolved": "https://registry.npmjs.org/@types/react/-/react-19.3.3.tgz",
      "integrity": "sha512-K8uWpJc4teiuOPdiP1umjeA9rGMgVPiXuoL66fcS1QlwBT1WMqY8PORmub9FadopIs+RCW6siYEs7Lpq+vDlog==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "csstype": "^3.2.2"
      }
    },
    "node_modules/@types/react-dom": {
      "version": "19.3.0",
      "resolved": "https://registry.npmjs.org/@types/react-dom/-/react-dom-19.3.0.tgz",
      "integrity": "sha512-ZI7bU42mZXXKHn/qNLEw2IrbiINU7X5+vfgdixBHkCNpYWXjKgfQ/P+uyGb5CjOLB9UcnTeg3rylQtV2hym44Q==",
      "dev": true,
      "license": "MIT",
      "peerDependencies": {
        "@types/react": "^19.3.0"
      }
    },
    "node_modules/@types/send": {
      "version": "1.2.1",
      "resolved": "https://registry.npmjs.org/@types/send/-/send-1.2.1.tgz",
      "integrity": "sha512-arsCikDvlU99zl1g69TcAB3mzZPpxgw0UQnaHeC1Nwb015xp8bknZv5rIfri9xTOcMuaVgvabfIRA7PSZVuZIQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/node": "*"
      }
    },
    "node_modules/@types/serve-static": {
      "version": "2.2.0",
      "resolved": "https://registry.npmjs.org/@types/serve-static/-/serve-static-2.2.0.tgz",
      "integrity": "sha512-8mam4H1NHLtu7nmtalF7eyBH14QyOASmcxHhSfEoRyr0nP/YdoesEtU+uSRvMe96TW/HPTtkoKqQLl53N7UXMQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/http-errors": "*",
        "@types/node": "*"
      }
    },
    "node_modules/accepts": {
      "version": "1.3.9",
      "resolved": "https://registry.npmjs.org/accepts/-/accepts-1.3.9.tgz",
      "integrity": "sha512-rE953YTErUDjIGLSJLf0OXT8AsdAFY8mI6ghNtJxWLNz5LqNYWCIJ8QfIZlDQI+QtmVUOGB59UrxMVdZ1Kni9Q==",
      "license": "MIT",
      "dependencies": {
        "mime-types": "~2.1.34",
        "negotiator": "~0.6.5"
      },
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/array-flatten": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/array-flatten/-/array-flatten-1.1.1.tgz",
      "integrity": "sha512-PCVAQswWemu6UdxsDFFX/+gVeYqKAod3D3UVm91jHwynguOwAvYPhx8nNlM++NqRcK6CxxpUafjmhIdKiHibqg==",
      "license": "MIT"
    },
    "node_modules/bcryptjs": {
      "version": "2.4.3",
      "resolved": "https://registry.npmjs.org/bcryptjs/-/bcryptjs-2.4.3.tgz",
      "integrity": "sha512-V/Hy/X9Vt7f3BbPJEi8BdVFMByHi+jNXrYkW3huaybV/kQ0KJg0Y6PkEMbn+zeT+i+SiKZ/HMqJGIIt4LZDqNQ==",
      "license": "MIT"
    },
    "node_modules/body-parser": {
      "version": "1.20.9",
      "resolved": "https://registry.npmjs.org/body-parser/-/body-parser-1.20.9.tgz",
      "integrity": "sha512-FISIQxV5u91Y9gvuFq3q/tA/qTqLJn3AhRcEvyozyhJTh5OBFFtv827AdHU7Rbyct4r+Ba1/99oFa1Y3yuFsdw==",
      "license": "MIT",
      "dependencies": {
        "bytes": "~3.1.2",
        "content-type": "~1.0.5",
        "debug": "2.6.9",
        "depd": "2.0.0",
        "destroy": "~1.2.0",
        "http-errors": "~2.0.1",
        "iconv-lite": "~0.4.24",
        "on-finished": "~2.4.1",
        "qs": "~6.16.0",
        "raw-body": "~2.5.3",
        "type-is": "~1.6.18",
        "unpipe": "~1.0.0"
      },
      "engines": {
        "node": ">= 0.8",
        "npm": "1.2.8000 || >= 1.4.16"
      }
    },
    "node_modules/buffer-equal-constant-time": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/buffer-equal-constant-time/-/buffer-equal-constant-time-1.0.1.tgz",
      "integrity": "sha512-zRpUiDwd/xk6ADqPMATG8vc9VPrkck7T07OIx0gnjmJAnHnTVXNQG3vfvWNuiZIkwu9KrKdA1iJKfsfTVxE6NA==",
      "license": "BSD-3-Clause"
    },
    "node_modules/bytes": {
      "version": "3.1.2",
      "resolved": "https://registry.npmjs.org/bytes/-/bytes-3.1.2.tgz",
      "integrity": "sha512-/Nf7TyzTx6S3yRJObOAV7956r8cr2+Oj8AC5dt8wSP3BQAoeX58NoHyCU8P8zGkNXStjTSi6fzO6F0pBdcYbEg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/c12": {
      "version": "3.1.0",
      "resolved": "https://registry.npmjs.org/c12/-/c12-3.1.0.tgz",
      "integrity": "sha512-uWoS8OU1MEIsOv8p/5a82c3H31LsWVR5qiyXVfBNOzfffjUWtPnhAb4BYI2uG2HfGmZmFjCtui5XNWaps+iFuw==",
      "license": "MIT",
      "dependencies": {
        "chokidar": "^4.0.3",
        "confbox": "^0.2.2",
        "defu": "^6.1.4",
        "dotenv": "^16.6.1",
        "exsolve": "^1.0.7",
        "giget": "^2.0.0",
        "jiti": "^2.4.2",
        "ohash": "^2.0.11",
        "pathe": "^2.0.3",
        "perfect-debounce": "^1.0.0",
        "pkg-types": "^2.2.0",
        "rc9": "^2.1.2"
      },
      "peerDependencies": {
        "magicast": "^0.3.5"
      },
      "peerDependenciesMeta": {
        "magicast": {
          "optional": true
        }
      }
    },
    "node_modules/call-bind-apply-helpers": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/call-bind-apply-helpers/-/call-bind-apply-helpers-1.0.2.tgz",
      "integrity": "sha512-Sp1ablJ0ivDkSzjcaJdxEunN5/XvksFJ2sMBFfq6x0ryhQV/2b/KwFe21cMpmHtPOSij8K99/wSfoEuTObmuMQ==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "function-bind": "^1.1.2"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/call-bound": {
      "version": "1.0.4",
      "resolved": "https://registry.npmjs.org/call-bound/-/call-bound-1.0.4.tgz",
      "integrity": "sha512-+ys997U96po4Kx/ABpBCqhA9EuxJaQWDQg7295H4hBphv3IZg0boBKuwYpt4YXp6MZ5AmZQnU/tyMTlRpaSejg==",
      "license": "MIT",
      "dependencies": {
        "call-bind-apply-helpers": "^1.0.2",
        "get-intrinsic": "^1.3.0"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/chokidar": {
      "version": "4.0.3",
      "resolved": "https://registry.npmjs.org/chokidar/-/chokidar-4.0.3.tgz",
      "integrity": "sha512-Qgzu8kfBvo+cA4962jnP1KkS6Dop5NS6g7R5LFYJr4b8Ub94PPQXUksCw9PvXoeXPRRddRNC5C1JQUR2SMGtnA==",
      "license": "MIT",
      "dependencies": {
        "readdirp": "^4.0.1"
      },
      "engines": {
        "node": ">= 14.16.0"
      },
      "funding": {
        "url": "https://paulmillr.com/funding/"
      }
    },
    "node_modules/citty": {
      "version": "0.1.6",
      "resolved": "https://registry.npmjs.org/citty/-/citty-0.1.6.tgz",
      "integrity": "sha512-tskPPKEs8D2KPafUypv2gxwJP8h/OaJmC82QQGGDQcHvXX43xF2VDACcJVmZ0EuSxkpO9Kc4MlrA3q0+FG58AQ==",
      "license": "MIT",
      "dependencies": {
        "consola": "^3.2.3"
      }
    },
    "node_modules/confbox": {
      "version": "0.2.4",
      "resolved": "https://registry.npmjs.org/confbox/-/confbox-0.2.4.tgz",
      "integrity": "sha512-ysOGlgTFbN2/Y6Cg3Iye8YKulHw+R2fNXHrgSmXISQdMnomY6eNDprVdW9R5xBguEqI954+S6709UyiO7B+6OQ==",
      "license": "MIT"
    },
    "node_modules/consola": {
      "version": "3.4.2",
      "resolved": "https://registry.npmjs.org/consola/-/consola-3.4.2.tgz",
      "integrity": "sha512-5IKcdX0nnYavi6G7TtOhwkYzyjfJlatbjMjuLSfE2kYT5pMDOilZ4OvMhi637CcDICTmz3wARPoyhqyX1Y+XvA==",
      "license": "MIT",
      "engines": {
        "node": "^14.18.0 || >=16.10.0"
      }
    },
    "node_modules/content-disposition": {
      "version": "0.5.4",
      "resolved": "https://registry.npmjs.org/content-disposition/-/content-disposition-0.5.4.tgz",
      "integrity": "sha512-FveZTNuGw04cxlAiWbzi6zTAL/lhehaWbTtgluJh4/E95DqMwTmha3KZN1aAWA8cFIhHzMZUvLevkw5Rqk+tSQ==",
      "license": "MIT",
      "dependencies": {
        "safe-buffer": "5.2.1"
      },
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/content-type": {
      "version": "1.0.5",
      "resolved": "https://registry.npmjs.org/content-type/-/content-type-1.0.5.tgz",
      "integrity": "sha512-nTjqfcBFEipKdXCv4YDQWCfmcLZKm81ldF0pAopTvyrFGVbcR6P/VAAd5G7N+0tTr8QqiU0tFadD6FK4NtJwOA==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/cookie": {
      "version": "0.7.2",
      "resolved": "https://registry.npmjs.org/cookie/-/cookie-0.7.2.tgz",
      "integrity": "sha512-yki5XnKuf750l50uGTllt6kKILY4nQ1eNIQatoXEByZ5dWgnKqbnqmTrBE5B4N7lrMJKQ2ytWMiTO2o0v6Ew/w==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/cookie-signature": {
      "version": "1.0.7",
      "resolved": "https://registry.npmjs.org/cookie-signature/-/cookie-signature-1.0.7.tgz",
      "integrity": "sha512-NXdYc3dLr47pBkpUCHtKSwIOQXLVn8dZEuywboCOJY/osA0wFSLlSawr3KN8qXJEyX66FcONTH8EIlVuK0yyFA==",
      "license": "MIT"
    },
    "node_modules/cors": {
      "version": "2.8.6",
      "resolved": "https://registry.npmjs.org/cors/-/cors-2.8.6.tgz",
      "integrity": "sha512-tJtZBBHA6vjIAaF6EnIaq6laBBP9aq/Y3ouVJjEfoHbRBcHBAHYcMh/w8LDrk2PvIMMq8gmopa5D4V8RmbrxGw==",
      "license": "MIT",
      "dependencies": {
        "object-assign": "^4",
        "vary": "^1"
      },
      "engines": {
        "node": ">= 0.10"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/csstype": {
      "version": "3.2.4",
      "resolved": "https://registry.npmjs.org/csstype/-/csstype-3.2.4.tgz",
      "integrity": "sha512-PoKaoPzQapnEoqUSnHx1u6W6ku8CVEgKsnpmmzU3m1nwkidpPBQ8V/Zq2+bWNrsOKoKLwTGdbx6xF7BXP1zLVQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/debug": {
      "version": "2.6.9",
      "resolved": "https://registry.npmjs.org/debug/-/debug-2.6.9.tgz",
      "integrity": "sha512-bC7ElrdJaJnPbAP+1EotYvqZsb3ecl5wi6Bfi6BJTUcNowp6cvspg0jXznRTKDjm/E7AdgFBVeAPVMNcKGsHMA==",
      "license": "MIT",
      "dependencies": {
        "ms": "2.0.0"
      }
    },
    "node_modules/deepmerge-ts": {
      "version": "7.1.5",
      "resolved": "https://registry.npmjs.org/deepmerge-ts/-/deepmerge-ts-7.1.5.tgz",
      "integrity": "sha512-HOJkrhaYsweh+W+e74Yn7YStZOilkoPb6fycpwNLKzSPtruFs48nYis0zy5yJz1+ktUhHxoRDJ27RQAWLIJVJw==",
      "license": "BSD-3-Clause",
      "engines": {
        "node": ">=16.0.0"
      }
    },
    "node_modules/defu": {
      "version": "6.1.7",
      "resolved": "https://registry.npmjs.org/defu/-/defu-6.1.7.tgz",
      "integrity": "sha512-7z22QmUWiQ/2d0KkdYmANbRUVABpZ9SNYyH5vx6PZ+nE5bcC0l7uFvEfHlyld/HcGBFTL536ClDt3DEcSlEJAQ==",
      "license": "MIT"
    },
    "node_modules/depd": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/depd/-/depd-2.0.0.tgz",
      "integrity": "sha512-g7nH6P6dyDioJogAAGprGpCtVImJhpPk/roCzdb3fIh61/s/nPsfR6onyMwkCAR/OlC3yBC0lESvUoQEAssIrw==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/destr": {
      "version": "2.0.5",
      "resolved": "https://registry.npmjs.org/destr/-/destr-2.0.5.tgz",
      "integrity": "sha512-ugFTXCtDZunbzasqBxrK93Ik/DRYsO6S/fedkWEMKqt04xZ4csmnmwGDBAb07QWNaGMAmnTIemsYZCksjATwsA==",
      "license": "MIT"
    },
    "node_modules/destroy": {
      "version": "1.2.0",
      "resolved": "https://registry.npmjs.org/destroy/-/destroy-1.2.0.tgz",
      "integrity": "sha512-2sJGJTaXIIaR1w4iJSNoN0hnMY7Gpc/n8D4qSCJw8QqFWXf7cuAgnEHxBpweaVcPevC2l3KpjYCx3NypQQgaJg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8",
        "npm": "1.2.8000 || >= 1.4.16"
      }
    },
    "node_modules/dotenv": {
      "version": "16.6.1",
      "resolved": "https://registry.npmjs.org/dotenv/-/dotenv-16.6.1.tgz",
      "integrity": "sha512-uBq4egWHTcTt33a72vpSG0z3HnPuIl6NqYcTrKEg2azoEyl2hpW0zqlxysq2pK9HlDIHyHyakeYaYnSAwd8bow==",
      "license": "BSD-2-Clause",
      "engines": {
        "node": ">=12"
      },
      "funding": {
        "url": "https://dotenvx.com"
      }
    },
    "node_modules/dunder-proto": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/dunder-proto/-/dunder-proto-1.0.1.tgz",
      "integrity": "sha512-KIN/nDJBQRcXw0MLVhZE9iQHmG68qAVIBg9CqmUYjmQIhgij9U5MFvrqkUL5FbtyyzZuOeOt0zdeRe4UY7ct+A==",
      "license": "MIT",
      "dependencies": {
        "call-bind-apply-helpers": "^1.0.1",
        "es-errors": "^1.3.0",
        "gopd": "^1.2.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/ecdsa-sig-formatter": {
      "version": "1.0.11",
      "resolved": "https://registry.npmjs.org/ecdsa-sig-formatter/-/ecdsa-sig-formatter-1.0.11.tgz",
      "integrity": "sha512-nagl3RYrbNv6kQkeJIpt6NJZy8twLB/2vtz6yN9Z4vRKHN4/QZJIEbqohALSgwKdnksuY3k5Addp5lg8sVoVcQ==",
      "license": "Apache-2.0",
      "dependencies": {
        "safe-buffer": "^5.0.1"
      }
    },
    "node_modules/ee-first": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/ee-first/-/ee-first-1.1.1.tgz",
      "integrity": "sha512-WMwm9LhRUo+WUaRN+vRuETqG89IgZphVSNkdFgeb6sS/E4OrDIN7t48CAewSHXc6C8lefD8KKfr5vY61brQlow==",
      "license": "MIT"
    },
    "node_modules/effect": {
      "version": "3.21.0",
      "resolved": "https://registry.npmjs.org/effect/-/effect-3.21.0.tgz",
      "integrity": "sha512-PPN80qRokCd1f015IANNhrwOnLO7GrrMQfk4/lnZRE/8j7UPWrNNjPV0uBrZutI/nHzernbW+J0hdqQysHiSnQ==",
      "license": "MIT",
      "dependencies": {
        "@standard-schema/spec": "^1.0.0",
        "fast-check": "^3.23.1"
      }
    },
    "node_modules/empathic": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/empathic/-/empathic-2.0.0.tgz",
      "integrity": "sha512-i6UzDscO/XfAcNYD75CfICkmfLedpyPDdozrLMmQc5ORaQcdMoc21OnlEylMIqI7U8eniKrPMxxtj8k0vhmJhA==",
      "license": "MIT",
      "engines": {
        "node": ">=14"
      }
    },
    "node_modules/encodeurl": {
      "version": "2.0.3",
      "resolved": "https://registry.npmjs.org/encodeurl/-/encodeurl-2.0.3.tgz",
      "integrity": "sha512-mIteYONiEfc4xWf2F1WXovh1c8npzS00vNeiUPdwFF+QlVJni+gNvpQltLMQhob8rew/bWWc/bGTuUr0EUGt0w==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/es-define-property": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/es-define-property/-/es-define-property-1.0.1.tgz",
      "integrity": "sha512-e3nRfgfUZ4rNGL232gUgX06QNyyez04KdjFrF+LTRoOXmrOgFKDg4BCdsjW8EnT69eqdYGmRpJwiPVYNrCaW3g==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/es-errors": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/es-errors/-/es-errors-1.3.0.tgz",
      "integrity": "sha512-Zf5H2Kxt2xjTvbJvP2ZWLEICxA6j+hAmMzIlypy4xcBg1vKVnx89Wy0GbS+kf5cwCVFFzdCFh2XSCFNULS6csw==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/es-object-atoms": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/es-object-atoms/-/es-object-atoms-1.1.2.tgz",
      "integrity": "sha512-HWcBoN6NileqtSydK2FqHbS/LoDd2pqrnQHLyJzBj4kOp/ky2MWMN694xOfkK8/SnUsW2DH7EfyVlydKCsm1Zw==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/esbuild": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.28.2.tgz",
      "integrity": "sha512-HKVLS8dvII+xoKW9kmqxbRKrnWEXfJJr/FZhhJmiqIB0e053QNYFqOBouTMO/k5sID4MvCiUCvv8b9M4h32wIA==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "bin": {
        "esbuild": "bin/esbuild"
      },
      "engines": {
        "node": ">=18"
      },
      "optionalDependencies": {
        "@esbuild/aix-ppc64": "0.28.2",
        "@esbuild/android-arm": "0.28.2",
        "@esbuild/android-arm64": "0.28.2",
        "@esbuild/android-x64": "0.28.2",
        "@esbuild/darwin-arm64": "0.28.2",
        "@esbuild/darwin-x64": "0.28.2",
        "@esbuild/freebsd-arm64": "0.28.2",
        "@esbuild/freebsd-x64": "0.28.2",
        "@esbuild/linux-arm": "0.28.2",
        "@esbuild/linux-arm64": "0.28.2",
        "@esbuild/linux-ia32": "0.28.2",
        "@esbuild/linux-loong64": "0.28.2",
        "@esbuild/linux-mips64el": "0.28.2",
        "@esbuild/linux-ppc64": "0.28.2",
        "@esbuild/linux-riscv64": "0.28.2",
        "@esbuild/linux-s390x": "0.28.2",
        "@esbuild/linux-x64": "0.28.2",
        "@esbuild/netbsd-arm64": "0.28.2",
        "@esbuild/netbsd-x64": "0.28.2",
        "@esbuild/openbsd-arm64": "0.28.2",
        "@esbuild/openbsd-x64": "0.28.2",
        "@esbuild/openharmony-arm64": "0.28.2",
        "@esbuild/sunos-x64": "0.28.2",
        "@esbuild/win32-arm64": "0.28.2",
        "@esbuild/win32-ia32": "0.28.2",
        "@esbuild/win32-x64": "0.28.2"
      }
    },
    "node_modules/escape-html": {
      "version": "1.0.3",
      "resolved": "https://registry.npmjs.org/escape-html/-/escape-html-1.0.3.tgz",
      "integrity": "sha512-NiSupZ4OeuGwr68lGIeym/ksIZMJodUGOSCZ/FSnTxcrekbvqrgdUxlJOMpijaKZVjAJrWrGs/6Jy8OMuyj9ow==",
      "license": "MIT"
    },
    "node_modules/etag": {
      "version": "1.8.1",
      "resolved": "https://registry.npmjs.org/etag/-/etag-1.8.1.tgz",
      "integrity": "sha512-aIL5Fx7mawVa300al2BnEE4iNvo1qETxLrPI/o05L7z6go7fCw1J6EQmbK4FmJ2AS7kgVF/KEZWufBfdClMcPg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/express": {
      "version": "4.22.3",
      "resolved": "https://registry.npmjs.org/express/-/express-4.22.3.tgz",
      "integrity": "sha512-Bdcs4+3qlpVlx2NRn6fgX2Ue2/gGRaPeawebgclM0ERSCqDpA+owF1fdPwjJUTAJWMTuAaxjDf+hzb0/4eKvvw==",
      "license": "MIT",
      "dependencies": {
        "accepts": "~1.3.8",
        "array-flatten": "1.1.1",
        "body-parser": "~1.20.5",
        "content-disposition": "~0.5.4",
        "content-type": "~1.0.4",
        "cookie": "~0.7.1",
        "cookie-signature": "~1.0.6",
        "debug": "2.6.9",
        "depd": "2.0.0",
        "encodeurl": "~2.0.0",
        "escape-html": "~1.0.3",
        "etag": "~1.8.1",
        "finalhandler": "~1.3.1",
        "fresh": "~0.5.2",
        "http-errors": "~2.0.0",
        "merge-descriptors": "1.0.3",
        "methods": "~1.1.2",
        "on-finished": "~2.4.1",
        "parseurl": "~1.3.3",
        "path-to-regexp": "~0.1.13",
        "proxy-addr": "~2.0.7",
        "qs": "~6.16.0",
        "range-parser": "~1.2.1",
        "safe-buffer": "5.2.1",
        "send": "~0.19.0",
        "serve-static": "~1.16.2",
        "setprototypeof": "1.2.0",
        "statuses": "~2.0.1",
        "type-is": "~1.6.18",
        "utils-merge": "1.0.1",
        "vary": "~1.1.2"
      },
      "engines": {
        "node": ">= 0.10.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/exsolve": {
      "version": "1.3.1",
      "resolved": "https://registry.npmjs.org/exsolve/-/exsolve-1.3.1.tgz",
      "integrity": "sha512-txD0+e6e5uj8ZIKtTgH4wl1ZuNgENMTx/LYtdUDZHUj0juUDGBJHG4NGL3hwoNNj362VGP6gI5KjkVniSqkm5g==",
      "license": "MIT"
    },
    "node_modules/fast-check": {
      "version": "3.23.2",
      "resolved": "https://registry.npmjs.org/fast-check/-/fast-check-3.23.2.tgz",
      "integrity": "sha512-h5+1OzzfCC3Ef7VbtKdcv7zsstUQwUDlYpUTvjeUsJAssPgLn7QzbboPtL5ro04Mq0rPOsMzl7q5hIbRs2wD1A==",
      "funding": [
        {
          "type": "individual",
          "url": "https://github.com/sponsors/dubzzz"
        },
        {
          "type": "opencollective",
          "url": "https://opencollective.com/fast-check"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "pure-rand": "^6.1.0"
      },
      "engines": {
        "node": ">=8.0.0"
      }
    },
    "node_modules/fdir": {
      "version": "6.5.0",
      "resolved": "https://registry.npmjs.org/fdir/-/fdir-6.5.0.tgz",
      "integrity": "sha512-tIbYtZbucOs0BRGqPJkshJUYdL+SDH7dVM8gjy+ERp3WAUjLEFJE+02kanyHtwjWOnwrKYBiwAmM0p4kLJAnXg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12.0.0"
      },
      "peerDependencies": {
        "picomatch": "^3 || ^4"
      },
      "peerDependenciesMeta": {
        "picomatch": {
          "optional": true
        }
      }
    },
    "node_modules/finalhandler": {
      "version": "1.3.2",
      "resolved": "https://registry.npmjs.org/finalhandler/-/finalhandler-1.3.2.tgz",
      "integrity": "sha512-aA4RyPcd3badbdABGDuTXCMTtOneUCAYH/gxoYRTZlIJdF0YPWuGqiAsIrhNnnqdXGswYk6dGujem4w80UJFhg==",
      "license": "MIT",
      "dependencies": {
        "debug": "2.6.9",
        "encodeurl": "~2.0.0",
        "escape-html": "~1.0.3",
        "on-finished": "~2.4.1",
        "parseurl": "~1.3.3",
        "statuses": "~2.0.2",
        "unpipe": "~1.0.0"
      },
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/forwarded": {
      "version": "0.2.0",
      "resolved": "https://registry.npmjs.org/forwarded/-/forwarded-0.2.0.tgz",
      "integrity": "sha512-buRG0fpBtRHSTCOASe6hD258tEubFoRLb4ZNA6NxMVHNw2gOcwHo9wyablzMzOA5z9xA9L1KNjk/Nt6MT9aYow==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/fresh": {
      "version": "0.5.2",
      "resolved": "https://registry.npmjs.org/fresh/-/fresh-0.5.2.tgz",
      "integrity": "sha512-zJ2mQYM18rEFOudeV4GShTGIQ7RbzA7ozbU9I/XBpm7kqgMywgmylMwXHxZJmkVoYkna9d2pVXVXPdYTP9ej8Q==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/fsevents": {
      "version": "2.3.3",
      "resolved": "https://registry.npmjs.org/fsevents/-/fsevents-2.3.3.tgz",
      "integrity": "sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": "^8.16.0 || ^10.6.0 || >=11.0.0"
      }
    },
    "node_modules/function-bind": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/function-bind/-/function-bind-1.1.2.tgz",
      "integrity": "sha512-7XHNxH7qX9xG5mIwxkhumTox/MIRNcOgDrxWsMt2pAr23WHp6MrRlN7FBSFpCpr+oVO0F744iUgR82nJMfG2SA==",
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/get-intrinsic": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/get-intrinsic/-/get-intrinsic-1.3.0.tgz",
      "integrity": "sha512-9fSjSaos/fRIVIp+xSJlE6lfwhES7LNtKaCBIamHsjr2na1BiABJPo0mOjjz8GJDURarmCPGqaiVg5mfjb98CQ==",
      "license": "MIT",
      "dependencies": {
        "call-bind-apply-helpers": "^1.0.2",
        "es-define-property": "^1.0.1",
        "es-errors": "^1.3.0",
        "es-object-atoms": "^1.1.1",
        "function-bind": "^1.1.2",
        "get-proto": "^1.0.1",
        "gopd": "^1.2.0",
        "has-symbols": "^1.1.0",
        "hasown": "^2.0.2",
        "math-intrinsics": "^1.1.0"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/get-proto": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/get-proto/-/get-proto-1.0.1.tgz",
      "integrity": "sha512-sTSfBjoXBp89JvIKIefqw7U2CCebsc74kiY6awiGogKtoSGbgjYE/G/+l9sF3MWFPNc9IcoOC4ODfKHfxFmp0g==",
      "license": "MIT",
      "dependencies": {
        "dunder-proto": "^1.0.1",
        "es-object-atoms": "^1.0.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/giget": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/giget/-/giget-2.0.0.tgz",
      "integrity": "sha512-L5bGsVkxJbJgdnwyuheIunkGatUF/zssUoxxjACCseZYAVbaqdh9Tsmmlkl8vYan09H7sbvKt4pS8GqKLBrEzA==",
      "license": "MIT",
      "dependencies": {
        "citty": "^0.1.6",
        "consola": "^3.4.0",
        "defu": "^6.1.4",
        "node-fetch-native": "^1.6.6",
        "nypm": "^0.6.0",
        "pathe": "^2.0.3"
      },
      "bin": {
        "giget": "dist/cli.mjs"
      }
    },
    "node_modules/gopd": {
      "version": "1.2.0",
      "resolved": "https://registry.npmjs.org/gopd/-/gopd-1.2.0.tgz",
      "integrity": "sha512-ZUKRh6/kUFoAiTAtTYPZJ3hw9wNxx+BIBOijnlG9PnrJsCcSjs1wyyD6vJpaYtgnzDrKYRSqf3OO6Rfa93xsRg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/has-symbols": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/has-symbols/-/has-symbols-1.1.0.tgz",
      "integrity": "sha512-1cDNdwJ2Jaohmb3sg4OmKaMBwuC48sYni5HUw2DvsC8LjGTLK9h+eb1X6RyuOHe4hT0ULCW68iomhjUoKUqlPQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/hasown": {
      "version": "2.0.4",
      "resolved": "https://registry.npmjs.org/hasown/-/hasown-2.0.4.tgz",
      "integrity": "sha512-T2UbfbBEF32wiepXIsMlTW9+dDYC6wMh/t/vYA4tuOMKqWz/n3vr1NFSxQiyP+zk2mXsoMA/i/7qV6LKut1t1A==",
      "license": "MIT",
      "dependencies": {
        "function-bind": "^1.1.2"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/helmet": {
      "version": "8.3.1",
      "resolved": "https://registry.npmjs.org/helmet/-/helmet-8.3.1.tgz",
      "integrity": "sha512-lanF8Fty4Q28Mg8A6FVPhBTgtEb+grzFhwLyc2VzWqHUN7/i1BAeObw7ChDB4aN+hSQJmF+w+53wYpuEV851lg==",
      "license": "MIT",
      "engines": {
        "node": ">=18.0.0"
      },
      "funding": {
        "url": "https://github.com/sponsors/EvanHahn"
      }
    },
    "node_modules/http-errors": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/http-errors/-/http-errors-2.0.1.tgz",
      "integrity": "sha512-4FbRdAX+bSdmo4AUFuS0WNiPz8NgFt+r8ThgNWmlrjQjt1Q7ZR9+zTlce2859x4KSXrwIsaeTqDoKQmtP8pLmQ==",
      "license": "MIT",
      "dependencies": {
        "depd": "~2.0.0",
        "inherits": "~2.0.4",
        "setprototypeof": "~1.2.0",
        "statuses": "~2.0.2",
        "toidentifier": "~1.0.1"
      },
      "engines": {
        "node": ">= 0.8"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/iconv-lite": {
      "version": "0.4.24",
      "resolved": "https://registry.npmjs.org/iconv-lite/-/iconv-lite-0.4.24.tgz",
      "integrity": "sha512-v3MXnZAcvnywkTUEZomIActle7RXXeedOR31wwl7VlyoXO4Qi9arvSenNQWne1TcRwhCL1HwLI21bEqdpj8/rA==",
      "license": "MIT",
      "dependencies": {
        "safer-buffer": ">= 2.1.2 < 3"
      },
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/inherits": {
      "version": "2.0.4",
      "resolved": "https://registry.npmjs.org/inherits/-/inherits-2.0.4.tgz",
      "integrity": "sha512-k/vGaX4/Yla3WzyMCvTQOXYeIHvqOKtnqBduzTHpzpQZzAskKMhZ2K+EnBiSM9zGSoIFeMpXKxa4dYeZIQqewQ==",
      "license": "ISC"
    },
    "node_modules/ipaddr.js": {
      "version": "1.9.1",
      "resolved": "https://registry.npmjs.org/ipaddr.js/-/ipaddr.js-1.9.1.tgz",
      "integrity": "sha512-0KI/607xoxSToH7GjN1FfSbLoU0+btTicjsQSWQlh/hZykN8KpmMf7uYwPW3R+akZ6R/w18ZlXSHBYXiYUPO3g==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.10"
      }
    },
    "node_modules/jiti": {
      "version": "2.7.0",
      "resolved": "https://registry.npmjs.org/jiti/-/jiti-2.7.0.tgz",
      "integrity": "sha512-AC/7JofJvZGrrneWNaEnJeOLUx+JlGt7tNa0wZiRPT4MY1wmfKjt2+6O2p2uz2+skll8OZZmJMNqeke7kKbNgQ==",
      "license": "MIT",
      "bin": {
        "jiti": "lib/jiti-cli.mjs"
      }
    },
    "node_modules/jsonwebtoken": {
      "version": "9.0.3",
      "resolved": "https://registry.npmjs.org/jsonwebtoken/-/jsonwebtoken-9.0.3.tgz",
      "integrity": "sha512-MT/xP0CrubFRNLNKvxJ2BYfy53Zkm++5bX9dtuPbqAeQpTVe0MQTFhao8+Cp//EmJp244xt6Drw/GVEGCUj40g==",
      "license": "MIT",
      "dependencies": {
        "jws": "^4.0.1",
        "lodash.includes": "^4.3.0",
        "lodash.isboolean": "^3.0.3",
        "lodash.isinteger": "^4.0.4",
        "lodash.isnumber": "^3.0.3",
        "lodash.isplainobject": "^4.0.6",
        "lodash.isstring": "^4.0.1",
        "lodash.once": "^4.0.0",
        "ms": "^2.1.1",
        "semver": "^7.5.4"
      },
      "engines": {
        "node": ">=12",
        "npm": ">=6"
      }
    },
    "node_modules/jsonwebtoken/node_modules/ms": {
      "version": "2.1.3",
      "resolved": "https://registry.npmjs.org/ms/-/ms-2.1.3.tgz",
      "integrity": "sha512-6FlzubTLZG3J2a/NVCAleEhjzq5oxgHyaCU9yYXvcLsvoVaHJq/s5xXI6/XXP6tz7R9xAOtHnSO/tXtF3WRTlA==",
      "license": "MIT"
    },
    "node_modules/jwa": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/jwa/-/jwa-2.0.1.tgz",
      "integrity": "sha512-hRF04fqJIP8Abbkq5NKGN0Bbr3JxlQ+qhZufXVr0DvujKy93ZCbXZMHDL4EOtodSbCWxOqR8MS1tXA5hwqCXDg==",
      "license": "MIT",
      "dependencies": {
        "buffer-equal-constant-time": "^1.0.1",
        "ecdsa-sig-formatter": "1.0.11",
        "safe-buffer": "^5.0.1"
      }
    },
    "node_modules/jws": {
      "version": "4.0.1",
      "resolved": "https://registry.npmjs.org/jws/-/jws-4.0.1.tgz",
      "integrity": "sha512-EKI/M/yqPncGUUh44xz0PxSidXFr/+r0pA70+gIYhjv+et7yxM+s29Y+VGDkovRofQem0fs7Uvf4+YmAdyRduA==",
      "license": "MIT",
      "dependencies": {
        "jwa": "^2.0.1",
        "safe-buffer": "^5.0.1"
      }
    },
    "node_modules/lodash.includes": {
      "version": "4.3.0",
      "resolved": "https://registry.npmjs.org/lodash.includes/-/lodash.includes-4.3.0.tgz",
      "integrity": "sha512-W3Bx6mdkRTGtlJISOvVD/lbqjTlPPUDTMnlXZFnVwi9NKJ6tiAk6LVdlhZMm17VZisqhKcgzpO5Wz91PCt5b0w==",
      "license": "MIT"
    },
    "node_modules/lodash.isboolean": {
      "version": "3.0.3",
      "resolved": "https://registry.npmjs.org/lodash.isboolean/-/lodash.isboolean-3.0.3.tgz",
      "integrity": "sha512-Bz5mupy2SVbPHURB98VAcw+aHh4vRV5IPNhILUCsOzRmsTmSQ17jIuqopAentWoehktxGd9e/hbIXq980/1QJg==",
      "license": "MIT"
    },
    "node_modules/lodash.isinteger": {
      "version": "4.0.4",
      "resolved": "https://registry.npmjs.org/lodash.isinteger/-/lodash.isinteger-4.0.4.tgz",
      "integrity": "sha512-DBwtEWN2caHQ9/imiNeEA5ys1JoRtRfY3d7V9wkqtbycnAmTvRRmbHKDV4a0EYc678/dia0jrte4tjYwVBaZUA==",
      "license": "MIT"
    },
    "node_modules/lodash.isnumber": {
      "version": "3.0.3",
      "resolved": "https://registry.npmjs.org/lodash.isnumber/-/lodash.isnumber-3.0.3.tgz",
      "integrity": "sha512-QYqzpfwO3/CWf3XP+Z+tkQsfaLL/EnUlXWVkIk5FUPc4sBdTehEqZONuyRt2P67PXAk+NXmTBcc97zw9t1FQrw==",
      "license": "MIT"
    },
    "node_modules/lodash.isplainobject": {
      "version": "4.0.6",
      "resolved": "https://registry.npmjs.org/lodash.isplainobject/-/lodash.isplainobject-4.0.6.tgz",
      "integrity": "sha512-oSXzaWypCMHkPC3NvBEaPHf0KsA5mvPrOPgQWDsbg8n7orZ290M0BmC/jgRZ4vcJ6DTAhjrsSYgdsW/F+MFOBA==",
      "license": "MIT"
    },
    "node_modules/lodash.isstring": {
      "version": "4.0.1",
      "resolved": "https://registry.npmjs.org/lodash.isstring/-/lodash.isstring-4.0.1.tgz",
      "integrity": "sha512-0wJxfxH1wgO3GrbuP+dTTk7op+6L41QCXbGINEmD+ny/G/eCqGzxyCsh7159S+mgDDcoarnBw6PC1PS5+wUGgw==",
      "license": "MIT"
    },
    "node_modules/lodash.once": {
      "version": "4.1.1",
      "resolved": "https://registry.npmjs.org/lodash.once/-/lodash.once-4.1.1.tgz",
      "integrity": "sha512-Sb487aTOCr9drQVL8pIxOzVhafOjZN9UU54hiN8PU3uAiSV7lx1yYNpbNmex2PK6dSJoNTSJUUswT651yww3Mg==",
      "license": "MIT"
    },
    "node_modules/math-intrinsics": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/math-intrinsics/-/math-intrinsics-1.1.0.tgz",
      "integrity": "sha512-/IXtbwEk5HTPyEwyKX6hGkYXxM9nbj64B+ilVJnC/R6B0pH5G4V3b0pVbL7DBj4tkhBAppbQUlf6F6Xl9LHu1g==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/media-typer": {
      "version": "0.3.0",
      "resolved": "https://registry.npmjs.org/media-typer/-/media-typer-0.3.0.tgz",
      "integrity": "sha512-dq+qelQ9akHpcOl/gUVRTxVIOkAJ1wR3QAvb4RsVjS8oVoFjDGTc679wJYmUmknUF5HwMLOgb5O+a3KxfWapPQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/merge-descriptors": {
      "version": "1.0.3",
      "resolved": "https://registry.npmjs.org/merge-descriptors/-/merge-descriptors-1.0.3.tgz",
      "integrity": "sha512-gaNvAS7TZ897/rVaZ0nMtAyxNyi/pdbjbAwUpFQpN70GqnVfOiXpeUUMKRBmzXaSQ8DdTX4/0ms62r2K+hE6mQ==",
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/sindresorhus"
      }
    },
    "node_modules/methods": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/methods/-/methods-1.1.2.tgz",
      "integrity": "sha512-iclAHeNqNm68zFtnZ0e+1L2yUIdvzNoauKU4WBA3VvH/vPFieF7qfRlwUZU+DA9P9bPXIS90ulxoUoCH23sV2w==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/mime": {
      "version": "1.6.0",
      "resolved": "https://registry.npmjs.org/mime/-/mime-1.6.0.tgz",
      "integrity": "sha512-x0Vn8spI+wuJ1O6S7gnbaQg8Pxh4NNHb7KSINmEWKiPE4RKOplvijn+NkmYmmRgP68mc70j2EbeTFRsrswaQeg==",
      "license": "MIT",
      "bin": {
        "mime": "cli.js"
      },
      "engines": {
        "node": ">=4"
      }
    },
    "node_modules/mime-db": {
      "version": "1.52.0",
      "resolved": "https://registry.npmjs.org/mime-db/-/mime-db-1.52.0.tgz",
      "integrity": "sha512-sPU4uV7dYlvtWJxwwxHD0PuihVNiE7TyAbQ5SWxDCB9mUYvOgroQOwYQQOKPJ8CIbE+1ETVlOoK1UC2nU3gYvg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/mime-types": {
      "version": "2.1.35",
      "resolved": "https://registry.npmjs.org/mime-types/-/mime-types-2.1.35.tgz",
      "integrity": "sha512-ZDY+bPm5zTTF+YpCrAU9nK0UgICYPT0QtT1NZWFv4s++TNkcgVaT0g6+4R2uI4MjQjzysHB1zxuWL50hzaeXiw==",
      "license": "MIT",
      "dependencies": {
        "mime-db": "1.52.0"
      },
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/ms": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/ms/-/ms-2.0.0.tgz",
      "integrity": "sha512-Tpp60P6IUJDTuOq/5Z8cdskzJujfwqfOTkrwIwj7IRISpnkJnT6SyJ4PCPnGMoFjC9ddhal5KVIYtAt97ix05A==",
      "license": "MIT"
    },
    "node_modules/nanoid": {
      "version": "3.3.20",
      "resolved": "https://registry.npmjs.org/nanoid/-/nanoid-3.3.20.tgz",
      "integrity": "sha512-uKdg2G3GNCKQn9byYOpxbGqrT2fGO5KRt5J/8b3pok8rT6qxGWF6hxMyJiEYtAf+FVyYuD9hRaDqX5uPFYJ4ZQ==",
      "dev": true,
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "bin": {
        "nanoid": "bin/nanoid.cjs"
      },
      "engines": {
        "node": "^10 || ^12 || ^13.7 || ^14 || >=15.0.1"
      }
    },
    "node_modules/negotiator": {
      "version": "0.6.5",
      "resolved": "https://registry.npmjs.org/negotiator/-/negotiator-0.6.5.tgz",
      "integrity": "sha512-vW9jHoEh5h9LhFq1ty5UHkTKj41A4KXFxNhGt9NjLgftg+90zM0JztED16gRa9p+b/8R36ACwBTomlsQVgXnFQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/node-fetch-native": {
      "version": "1.6.7",
      "resolved": "https://registry.npmjs.org/node-fetch-native/-/node-fetch-native-1.6.7.tgz",
      "integrity": "sha512-g9yhqoedzIUm0nTnTqAQvueMPVOuIY16bqgAJJC8XOOubYFNwz6IER9qs0Gq2Xd0+CecCKFjtdDTMA4u4xG06Q==",
      "license": "MIT"
    },
    "node_modules/nypm": {
      "version": "0.6.12",
      "resolved": "https://registry.npmjs.org/nypm/-/nypm-0.6.12.tgz",
      "integrity": "sha512-4AhWntz+ds/P5kz1rN25yGegTPYsO5ffOy+8S0TeuXKZrgjlmgcEBLA1xubzcP/dWX4zYfNybv4TQERlL9Z0LQ==",
      "license": "MIT",
      "dependencies": {
        "citty": "^0.2.2",
        "pathe": "^2.0.3",
        "tinyexec": "^1.3.1"
      },
      "bin": {
        "nypm": "dist/cli.mjs"
      },
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/nypm/node_modules/citty": {
      "version": "0.2.2",
      "resolved": "https://registry.npmjs.org/citty/-/citty-0.2.2.tgz",
      "integrity": "sha512-+6vJA3L98yv+IdfKGZHBNiGW5KHn22e/JwID0Strsz8h4S/csAu/OuICwxrg44k5MRiZHWIo8XXuJgQTriRP4w==",
      "license": "MIT"
    },
    "node_modules/object-assign": {
      "version": "4.1.1",
      "resolved": "https://registry.npmjs.org/object-assign/-/object-assign-4.1.1.tgz",
      "integrity": "sha512-rJgTQnkUnH1sFw8yT6VSU3zD3sWmu6sZhIseY8VX+GRu3P6F7Fu+JNDoXfklElbLJSnc3FUQHVe4cU5hj+BcUg==",
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/object-inspect": {
      "version": "1.14.0",
      "resolved": "https://registry.npmjs.org/object-inspect/-/object-inspect-1.14.0.tgz",
      "integrity": "sha512-IVgHNlp/jwQX271+Xzoq9LZNTWXxZK+cEOrGBOBxXNbn7fapnZ+Ts6TVMgNOuAezwG2wdtnMX97tTPK6VEnuOQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/ohash": {
      "version": "2.0.12",
      "resolved": "https://registry.npmjs.org/ohash/-/ohash-2.0.12.tgz",
      "integrity": "sha512-65S/5gk9YSsaRjcyf7Nfa6h/d3E8/1gslpXfI4W7Dxn/oap8IKRuNT5VXkLQ1YFKIEg4apRY4Pj6aiwFzrDdmw==",
      "license": "MIT"
    },
    "node_modules/on-finished": {
      "version": "2.4.2",
      "resolved": "https://registry.npmjs.org/on-finished/-/on-finished-2.4.2.tgz",
      "integrity": "sha512-ATWUv387i+nLD49EiDoOft5scf32Vsdz3ktrQJG9bi7jRFmaXTssvyvj1EmeKVVgvesbqUtvQQvaS2TpTukAZQ==",
      "license": "MIT",
      "dependencies": {
        "ee-first": "1.1.1"
      },
      "engines": {
        "node": ">= 0.8"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/parseurl": {
      "version": "1.3.3",
      "resolved": "https://registry.npmjs.org/parseurl/-/parseurl-1.3.3.tgz",
      "integrity": "sha512-CiyeOxFT/JZyN5m0z9PfXw4SCBJ6Sygz1Dpl0wqjlhDEGGBP1GnsUVEL0p63hoG1fcj3fHynXi9NYO4nWOL+qQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/path-to-regexp": {
      "version": "0.1.13",
      "resolved": "https://registry.npmjs.org/path-to-regexp/-/path-to-regexp-0.1.13.tgz",
      "integrity": "sha512-A/AGNMFN3c8bOlvV9RreMdrv7jsmF9XIfDeCd87+I8RNg6s78BhJxMu69NEMHBSJFxKidViTEdruRwEk/WIKqA==",
      "license": "MIT"
    },
    "node_modules/pathe": {
      "version": "2.0.3",
      "resolved": "https://registry.npmjs.org/pathe/-/pathe-2.0.3.tgz",
      "integrity": "sha512-WUjGcAqP1gQacoQe+OBJsFA7Ld4DyXuUIjZ5cc75cLHvJ7dtNsTugphxIADwspS+AraAUePCKrSVtPLFj/F88w==",
      "license": "MIT"
    },
    "node_modules/perfect-debounce": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/perfect-debounce/-/perfect-debounce-1.0.0.tgz",
      "integrity": "sha512-xCy9V055GLEqoFaHoC1SoLIaLmWctgCUaBaWxDZ7/Zx4CTyX7cJQLJOok/orfjZAh9kEYpjJa4d0KcJmCbctZA==",
      "license": "MIT"
    },
    "node_modules/picocolors": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/picocolors/-/picocolors-1.1.1.tgz",
      "integrity": "sha512-xceH2snhtb5M9liqDsmEw56le376mTZkEX/jEb/RxNFyegNul7eNslCXP9FDj/Lcu0X8KEyMceP2ntpaHrDEVA==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/picomatch": {
      "version": "4.0.7",
      "resolved": "https://registry.npmjs.org/picomatch/-/picomatch-4.0.7.tgz",
      "integrity": "sha512-qcJu88Q2IWqJsDD529JKMdwGm/dvInW4HvQnRwiH9JtihJvzGOscDtHE3x1pBKeUOTysQ8kVmLnJ2kJu7yhcGA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12"
      },
      "funding": {
        "url": "https://github.com/sponsors/jonschlinkert"
      }
    },
    "node_modules/pkg-types": {
      "version": "2.4.0",
      "resolved": "https://registry.npmjs.org/pkg-types/-/pkg-types-2.4.0.tgz",
      "integrity": "sha512-07Fys7iVx0X6TcviMOgogM1Lk33ZyqOezMnU79S+kffWqwolG/5W9V8EgQSeYCIfFTYVgssRbnH630Oa2+soBA==",
      "license": "MIT",
      "dependencies": {
        "confbox": "^0.3.1",
        "exsolve": "^1.1.3",
        "pathe": "^2.0.3"
      }
    },
    "node_modules/pkg-types/node_modules/confbox": {
      "version": "0.3.2",
      "resolved": "https://registry.npmjs.org/confbox/-/confbox-0.3.2.tgz",
      "integrity": "sha512-ZUAKhKlkCOrIGKc8cj7zek9s9z1mveHif/25nUshI2BzCRzF7KH7KHa+Lnh2ubq+e1tIlaFuP763mzW4qVoehg==",
      "license": "MIT"
    },
    "node_modules/postcss": {
      "version": "8.5.35",
      "resolved": "https://registry.npmjs.org/postcss/-/postcss-8.5.35.tgz",
      "integrity": "sha512-BcO2AITrmcLMT9E6ePMePF2b8zIO3bDQrwcojnCZFncJ0V5cdITS09TOST7mj1wm/lCCMPmwkYUX3kY5zdLifA==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/postcss"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "nanoid": "^3.3.20",
        "picocolors": "^1.1.1",
        "source-map-js": "^1.3.0"
      },
      "engines": {
        "node": "^10 || ^12 || >=14"
      }
    },
    "node_modules/prisma": {
      "version": "6.19.3",
      "resolved": "https://registry.npmjs.org/prisma/-/prisma-6.19.3.tgz",
      "integrity": "sha512-++ZJ0ijLrDJF6hNB4t4uxg2br3fC4H9Yc9tcbjr2fcNFP3rh/SBNrAgjhsqBU4Ght8JPrVofG/ZkXfnSfnYsFg==",
      "hasInstallScript": true,
      "license": "Apache-2.0",
      "dependencies": {
        "@prisma/config": "6.19.3",
        "@prisma/engines": "6.19.3"
      },
      "bin": {
        "prisma": "build/index.js"
      },
      "engines": {
        "node": ">=18.18"
      },
      "peerDependencies": {
        "typescript": ">=5.1.0"
      },
      "peerDependenciesMeta": {
        "typescript": {
          "optional": true
        }
      }
    },
    "node_modules/proxy-addr": {
      "version": "2.0.8",
      "resolved": "https://registry.npmjs.org/proxy-addr/-/proxy-addr-2.0.8.tgz",
      "integrity": "sha512-5nnx0yGyVUcY6t9RnWcARWtwT9F1D8O9rt08htPvnd49W1IgZtmLkhu9WfMzQj1cFxjHIO6connUNVW5k7AVyQ==",
      "license": "MIT",
      "dependencies": {
        "forwarded": "0.2.0",
        "ipaddr.js": "1.9.1"
      },
      "engines": {
        "node": ">= 0.10"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/pure-rand": {
      "version": "6.1.0",
      "resolved": "https://registry.npmjs.org/pure-rand/-/pure-rand-6.1.0.tgz",
      "integrity": "sha512-bVWawvoZoBYpp6yIoQtQXHZjmz35RSVHnUOTefl8Vcjr8snTPY1wnpSPMWekcFwbxI6gtmT7rSYPFvz71ldiOA==",
      "funding": [
        {
          "type": "individual",
          "url": "https://github.com/sponsors/dubzzz"
        },
        {
          "type": "opencollective",
          "url": "https://opencollective.com/fast-check"
        }
      ],
      "license": "MIT"
    },
    "node_modules/qs": {
      "version": "6.16.3",
      "resolved": "https://registry.npmjs.org/qs/-/qs-6.16.3.tgz",
      "integrity": "sha512-sW09qAaIaVrB8p5tTWxx32sY5b0gZnF2tMBX/vwlv4iv5lvri8GnpYWKRKunDgrOF0YgjFZOPvUh8/QMmYhoww==",
      "license": "BSD-3-Clause",
      "dependencies": {
        "es-define-property": "^1.0.1",
        "side-channel": "^1.1.1"
      },
      "engines": {
        "node": ">=0.6"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/range-parser": {
      "version": "1.2.1",
      "resolved": "https://registry.npmjs.org/range-parser/-/range-parser-1.2.1.tgz",
      "integrity": "sha512-Hrgsx+orqoygnmhFbKaHE6c296J+HTAQXoxEF6gNupROmmGJRoyzfG3ccAveqCBrwr/2yxQ5BVd/GTl5agOwSg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/raw-body": {
      "version": "2.5.3",
      "resolved": "https://registry.npmjs.org/raw-body/-/raw-body-2.5.3.tgz",
      "integrity": "sha512-s4VSOf6yN0rvbRZGxs8Om5CWj6seneMwK3oDb4lWDH0UPhWcxwOWw5+qk24bxq87szX1ydrwylIOp2uG1ojUpA==",
      "license": "MIT",
      "dependencies": {
        "bytes": "~3.1.2",
        "http-errors": "~2.0.1",
        "iconv-lite": "~0.4.24",
        "unpipe": "~1.0.0"
      },
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/rc9": {
      "version": "2.1.2",
      "resolved": "https://registry.npmjs.org/rc9/-/rc9-2.1.2.tgz",
      "integrity": "sha512-btXCnMmRIBINM2LDZoEmOogIZU7Qe7zn4BpomSKZ/ykbLObuBdvG+mFq11DL6fjH1DRwHhrlgtYWG96bJiC7Cg==",
      "license": "MIT",
      "dependencies": {
        "defu": "^6.1.4",
        "destr": "^2.0.3"
      }
    },
    "node_modules/react": {
      "version": "19.3.1",
      "resolved": "https://registry.npmjs.org/react/-/react-19.3.1.tgz",
      "integrity": "sha512-QNhWdt7nrgVWWQG58QuGsAR3jv3Hbe4mb4vz7w2csnHavciZJgda1CPNaldF6eVxv90ud3jUXpKlHL69gO38yw==",
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/react-dom": {
      "version": "19.3.1",
      "resolved": "https://registry.npmjs.org/react-dom/-/react-dom-19.3.1.tgz",
      "integrity": "sha512-Y0bARz53lhEC1NMCASs0/j+faB/zqt3R8hpvg1e8+61ZVJ4UL0UdC4cBbXfZMcIuhrfgeILTLe+ZeBCavQPtKQ==",
      "license": "MIT",
      "dependencies": {
        "scheduler": "^0.28.0"
      },
      "peerDependencies": {
        "react": "^19.3.1"
      }
    },
    "node_modules/readdirp": {
      "version": "4.1.2",
      "resolved": "https://registry.npmjs.org/readdirp/-/readdirp-4.1.2.tgz",
      "integrity": "sha512-GDhwkLfywWL2s6vEjyhri+eXmfH6j1L7JE27WhqLeYzoh/A3DBaYGEj2H/HFZCn/kMfim73FXxEJTw06WtxQwg==",
      "license": "MIT",
      "engines": {
        "node": ">= 14.18.0"
      },
      "funding": {
        "type": "individual",
        "url": "https://paulmillr.com/funding/"
      }
    },
    "node_modules/rollup": {
      "version": "4.70.2",
      "resolved": "https://registry.npmjs.org/rollup/-/rollup-4.70.2.tgz",
      "integrity": "sha512-6+idIKZmqEkR8ELcsr4nQJ9oGkfEaBGPaEsw3GsFup8xJU70JVPaC0g8gFjyOmF202cpa0EtcuYN8azhxNizVA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/estree": "^1.0.11"
      },
      "bin": {
        "rollup": "dist/bin/rollup"
      },
      "engines": {
        "node": ">=18.0.0",
        "npm": ">=8.0.0"
      },
      "optionalDependencies": {
        "@rollup/rollup-android-arm-eabi": "4.70.2",
        "@rollup/rollup-android-arm64": "4.70.2",
        "@rollup/rollup-android-x64": "4.70.2",
        "@rollup/rollup-darwin-arm64": "4.70.2",
        "@rollup/rollup-darwin-x64": "4.70.2",
        "@rollup/rollup-freebsd-arm64": "4.70.2",
        "@rollup/rollup-freebsd-x64": "4.70.2",
        "@rollup/rollup-linux-arm-gnueabihf": "4.70.2",
        "@rollup/rollup-linux-arm-musleabihf": "4.70.2",
        "@rollup/rollup-linux-arm64-gnu": "4.70.2",
        "@rollup/rollup-linux-arm64-musl": "4.70.2",
        "@rollup/rollup-linux-loong64-gnu": "4.70.2",
        "@rollup/rollup-linux-loong64-musl": "4.70.2",
        "@rollup/rollup-linux-ppc64-gnu": "4.70.2",
        "@rollup/rollup-linux-ppc64-musl": "4.70.2",
        "@rollup/rollup-linux-riscv64-gnu": "4.70.2",
        "@rollup/rollup-linux-riscv64-musl": "4.70.2",
        "@rollup/rollup-linux-s390x-gnu": "4.70.2",
        "@rollup/rollup-linux-x64-gnu": "4.70.2",
        "@rollup/rollup-linux-x64-musl": "4.70.2",
        "@rollup/rollup-openbsd-x64": "4.70.2",
        "@rollup/rollup-openharmony-arm64": "4.70.2",
        "@rollup/rollup-win32-arm64-msvc": "4.70.2",
        "@rollup/rollup-win32-ia32-msvc": "4.70.2",
        "@rollup/rollup-win32-x64-gnu": "4.70.2",
        "@rollup/rollup-win32-x64-msvc": "4.70.2",
        "fsevents": "~2.3.2"
      }
    },
    "node_modules/safe-buffer": {
      "version": "5.2.1",
      "resolved": "https://registry.npmjs.org/safe-buffer/-/safe-buffer-5.2.1.tgz",
      "integrity": "sha512-rp3So07KcdmmKbGvgaNxQSJr7bGVSVk5S9Eq1F+ppbRo70+YeaDxkw5Dd8NPN+GD6bjnYm2VuPuCXmpuYvmCXQ==",
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/feross"
        },
        {
          "type": "patreon",
          "url": "https://www.patreon.com/feross"
        },
        {
          "type": "consulting",
          "url": "https://feross.org/support"
        }
      ],
      "license": "MIT"
    },
    "node_modules/safer-buffer": {
      "version": "2.1.2",
      "resolved": "https://registry.npmjs.org/safer-buffer/-/safer-buffer-2.1.2.tgz",
      "integrity": "sha512-YZo3K82SD7Riyi0E1EQPojLz7kpepnSQI9IyPbHHg1XXXevb5dJI7tpyN2ADxGcQbHG7vcyRHk0cbwqcQriUtg==",
      "license": "MIT"
    },
    "node_modules/scheduler": {
      "version": "0.28.0",
      "resolved": "https://registry.npmjs.org/scheduler/-/scheduler-0.28.0.tgz",
      "integrity": "sha512-juorfCmIkIw8tT+p5BXSm6PJjQF/ycEYmKyzURCIt/RaZIhL+PulbQ9Yu2z1HdOJDdqDTlxA1+xKBmHXJsczAw==",
      "license": "MIT"
    },
    "node_modules/semver": {
      "version": "7.8.6",
      "resolved": "https://registry.npmjs.org/semver/-/semver-7.8.6.tgz",
      "integrity": "sha512-9lpSSU4Mly3mrtruwLs1eLK6+gzbzqeBFwRNjIjE+9LuDpWdYctrQlQ3ej1Ilgi7gknpsTRnPoLP8DpCHqHIJw==",
      "license": "ISC",
      "bin": {
        "semver": "bin/semver.js"
      },
      "engines": {
        "node": ">=10"
      }
    },
    "node_modules/send": {
      "version": "0.19.2",
      "resolved": "https://registry.npmjs.org/send/-/send-0.19.2.tgz",
      "integrity": "sha512-VMbMxbDeehAxpOtWJXlcUS5E8iXh6QmN+BkRX1GARS3wRaXEEgzCcB10gTQazO42tpNIya8xIyNx8fll1OFPrg==",
      "license": "MIT",
      "dependencies": {
        "debug": "2.6.9",
        "depd": "2.0.0",
        "destroy": "1.2.0",
        "encodeurl": "~2.0.0",
        "escape-html": "~1.0.3",
        "etag": "~1.8.1",
        "fresh": "~0.5.2",
        "http-errors": "~2.0.1",
        "mime": "1.6.0",
        "ms": "2.1.3",
        "on-finished": "~2.4.1",
        "range-parser": "~1.2.1",
        "statuses": "~2.0.2"
      },
      "engines": {
        "node": ">= 0.8.0"
      }
    },
    "node_modules/send/node_modules/ms": {
      "version": "2.1.3",
      "resolved": "https://registry.npmjs.org/ms/-/ms-2.1.3.tgz",
      "integrity": "sha512-6FlzubTLZG3J2a/NVCAleEhjzq5oxgHyaCU9yYXvcLsvoVaHJq/s5xXI6/XXP6tz7R9xAOtHnSO/tXtF3WRTlA==",
      "license": "MIT"
    },
    "node_modules/serve-static": {
      "version": "1.16.3",
      "resolved": "https://registry.npmjs.org/serve-static/-/serve-static-1.16.3.tgz",
      "integrity": "sha512-x0RTqQel6g5SY7Lg6ZreMmsOzncHFU7nhnRWkKgWuMTu5NN0DR5oruckMqRvacAN9d5w6ARnRBXl9xhDCgfMeA==",
      "license": "MIT",
      "dependencies": {
        "encodeurl": "~2.0.0",
        "escape-html": "~1.0.3",
        "parseurl": "~1.3.3",
        "send": "~0.19.1"
      },
      "engines": {
        "node": ">= 0.8.0"
      }
    },
    "node_modules/setprototypeof": {
      "version": "1.2.0",
      "resolved": "https://registry.npmjs.org/setprototypeof/-/setprototypeof-1.2.0.tgz",
      "integrity": "sha512-E5LDX7Wrp85Kil5bhZv46j8jOeboKq5JMmYM3gVGdGH8xFpPWXUMsNrlODCrkoxMEeNi/XZIwuRvY4XNwYMJpw==",
      "license": "ISC"
    },
    "node_modules/side-channel": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/side-channel/-/side-channel-1.1.1.tgz",
      "integrity": "sha512-6x6dK6zJdpTzF4sQeNYxwtvBzf6Eg4GtlesS94HOvTudUeyK2WXAaIfmDgsyslYrRBeFIlsi54AYsFGUuhmvrQ==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "object-inspect": "^1.13.4",
        "side-channel-list": "^1.0.1",
        "side-channel-map": "^1.0.1",
        "side-channel-weakmap": "^1.0.2"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/side-channel-list": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/side-channel-list/-/side-channel-list-1.0.1.tgz",
      "integrity": "sha512-mjn/0bi/oUURjc5Xl7IaWi/OJJJumuoJFQJfDDyO46+hBWsfaVM65TBHq2eoZBhzl9EchxOijpkbRC8SVBQU0w==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "object-inspect": "^1.13.4"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/side-channel-map": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/side-channel-map/-/side-channel-map-1.0.1.tgz",
      "integrity": "sha512-VCjCNfgMsby3tTdo02nbjtM/ewra6jPHmpThenkTYh8pG9ucZ/1P8So4u4FGBek/BjpOVsDCMoLA/iuBKIFXRA==",
      "license": "MIT",
      "dependencies": {
        "call-bound": "^1.0.2",
        "es-errors": "^1.3.0",
        "get-intrinsic": "^1.2.5",
        "object-inspect": "^1.13.3"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/side-channel-weakmap": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/side-channel-weakmap/-/side-channel-weakmap-1.0.2.tgz",
      "integrity": "sha512-WPS/HvHQTYnHisLo9McqBHOJk2FkHO/tlpvldyrnem4aeQp4hai3gythswg6p01oSoTl58rcpiFAjF2br2Ak2A==",
      "license": "MIT",
      "dependencies": {
        "call-bound": "^1.0.2",
        "es-errors": "^1.3.0",
        "get-intrinsic": "^1.2.5",
        "object-inspect": "^1.13.3",
        "side-channel-map": "^1.0.1"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/source-map-js": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/source-map-js/-/source-map-js-1.3.0.tgz",
      "integrity": "sha512-pdUVfIWcK0kCgK831ibqkZDcL7I9zljjOu0TQFnA+fiQ6y1CYqYB7RkTOHHO45FGMg5P/Mvk/+4ToQ7gAYAL5Q==",
      "dev": true,
      "license": "BSD-3-Clause",
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/statuses": {
      "version": "2.0.2",
      "resolved": "https://registry.npmjs.org/statuses/-/statuses-2.0.2.tgz",
      "integrity": "sha512-DvEy55V3DB7uknRo+4iOGT5fP1slR8wQohVdknigZPMpMstaKJQWhwiYBACJE3Ul2pTnATihhBYnRhZQHGBiRw==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/tinyexec": {
      "version": "1.5.1",
      "resolved": "https://registry.npmjs.org/tinyexec/-/tinyexec-1.5.1.tgz",
      "integrity": "sha512-ncVVchJeBcLMSNzA59tp8kx2Z6KYoQxMexzwWxBAA5NctPBN2iJxAlfRAgIGAnnTCevY3MPO0MA2aPE070LYfw==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/tinyglobby": {
      "version": "0.2.17",
      "resolved": "https://registry.npmjs.org/tinyglobby/-/tinyglobby-0.2.17.tgz",
      "integrity": "sha512-wXR/dYpcqKmfWpEdZjiKJOwCNFndD0DMnrW/cYjVGttEkBfVgcLFHoNrlj47mjOVic9yyNu65alsgF4NQyTa2g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "fdir": "^6.5.0",
        "picomatch": "^4.0.4"
      },
      "engines": {
        "node": ">=12.0.0"
      },
      "funding": {
        "url": "https://github.com/sponsors/SuperchupuDev"
      }
    },
    "node_modules/toidentifier": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/toidentifier/-/toidentifier-1.0.1.tgz",
      "integrity": "sha512-o5sSPKEkg/DIQNmH43V0/uerLrpzVedkUh8tGNvaeXpfpuwjKenlSox/2O/BTlZUtEe+JG7s5YhEz608PlAHRA==",
      "license": "MIT",
      "engines": {
        "node": ">=0.6"
      }
    },
    "node_modules/tsx": {
      "version": "4.23.16",
      "resolved": "https://registry.npmjs.org/tsx/-/tsx-4.23.16.tgz",
      "integrity": "sha512-AdAQF29QXfohymtFo7DAJVTfkiWrfPNVxlfs0vrS9Sly/FZfPBJRG308k51LNHY6lxPCdjIlxKwCGVY2kyqmKA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "esbuild": "~0.28.0"
      },
      "bin": {
        "tsx": "dist/cli.mjs"
      },
      "engines": {
        "node": ">=18.0.0"
      },
      "optionalDependencies": {
        "fsevents": "~2.3.3"
      }
    },
    "node_modules/type-is": {
      "version": "1.6.18",
      "resolved": "https://registry.npmjs.org/type-is/-/type-is-1.6.18.tgz",
      "integrity": "sha512-TkRKr9sUTxEH8MdfuCSP7VizJyzRNMjj2J2do2Jr3Kym598JVdEksuzPQCnlFPW4ky9Q+iA+ma9BGm06XQBy8g==",
      "license": "MIT",
      "dependencies": {
        "media-typer": "0.3.0",
        "mime-types": "~2.1.24"
      },
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/typescript": {
      "version": "5.9.3",
      "resolved": "https://registry.npmjs.org/typescript/-/typescript-5.9.3.tgz",
      "integrity": "sha512-jl1vZzPDinLr9eUt3J/t7V6FgNEw9QjvBPdysz9KfQDD41fQrC2Y4vKQdiaUpFT4bXlb1RHhLpp8wtm6M5TgSw==",
      "devOptional": true,
      "license": "Apache-2.0",
      "bin": {
        "tsc": "bin/tsc",
        "tsserver": "bin/tsserver"
      },
      "engines": {
        "node": ">=14.17"
      }
    },
    "node_modules/undici-types": {
      "version": "6.21.0",
      "resolved": "https://registry.npmjs.org/undici-types/-/undici-types-6.21.0.tgz",
      "integrity": "sha512-iwDZqg0QAGrg9Rav5H4n0M64c3mkR59cJ6wQp+7C4nI0gsmExaedaYLNO44eT4AtBBwjbTiGPMlt2Md0T9H9JQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/unpipe": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/unpipe/-/unpipe-1.0.0.tgz",
      "integrity": "sha512-pjy2bYhSsufwWlKwPc+l3cN7+wuJlK6uz0YdJEOlQDbl6jo/YlPi4mb8agUkVC8BF7V8NuzeyPNqRksA3hztKQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/utils-merge": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/utils-merge/-/utils-merge-1.0.1.tgz",
      "integrity": "sha512-pMZTvIkT1d+TFGvDOqodOclx0QWkkgi6Tdoa8gC8ffGAAqz9pzPTZWAybbsHHoED/ztMtkv/VoYTYyShUn81hA==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4.0"
      }
    },
    "node_modules/vary": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/vary/-/vary-1.1.2.tgz",
      "integrity": "sha512-BNGbWLfd0eUPabhkXUVm0j8uuvREyTh5ovRa/dyow/BqAbZJyC+5fU+IzQOzmAKzYqYRAISoRhdQr3eIZ/PXqg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/vite": {
      "version": "6.4.6",
      "resolved": "https://registry.npmjs.org/vite/-/vite-6.4.6.tgz",
      "integrity": "sha512-RtsraAwEG68idOA6iUOoIpOlcSKROnf815aIq9qHTSrDNpLoBrBa12suyfcEd8qn0xwOVQI1Yhm1GbmTjF600A==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "esbuild": "^0.25.0",
        "fdir": "^6.4.4",
        "picomatch": "^4.0.2",
        "postcss": "^8.5.3",
        "rollup": "^4.34.9",
        "tinyglobby": "^0.2.13"
      },
      "bin": {
        "vite": "bin/vite.js"
      },
      "engines": {
        "node": "^18.0.0 || ^20.0.0 || >=22.0.0"
      },
      "funding": {
        "url": "https://github.com/vitejs/vite?sponsor=1"
      },
      "optionalDependencies": {
        "fsevents": "~2.3.3"
      },
      "peerDependencies": {
        "@types/node": "^18.0.0 || ^20.0.0 || >=22.0.0",
        "jiti": ">=1.21.0",
        "less": "*",
        "lightningcss": "^1.21.0",
        "sass": "*",
        "sass-embedded": "*",
        "stylus": "*",
        "sugarss": "*",
        "terser": "^5.16.0",
        "tsx": "^4.8.1",
        "yaml": "^2.4.2"
      },
      "peerDependenciesMeta": {
        "@types/node": {
          "optional": true
        },
        "jiti": {
          "optional": true
        },
        "less": {
          "optional": true
        },
        "lightningcss": {
          "optional": true
        },
        "sass": {
          "optional": true
        },
        "sass-embedded": {
          "optional": true
        },
        "stylus": {
          "optional": true
        },
        "sugarss": {
          "optional": true
        },
        "terser": {
          "optional": true
        },
        "tsx": {
          "optional": true
        },
        "yaml": {
          "optional": true
        }
      }
    },
    "node_modules/vite/node_modules/@esbuild/aix-ppc64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.25.12.tgz",
      "integrity": "sha512-Hhmwd6CInZ3dwpuGTF8fJG6yoWmsToE+vYgD4nytZVxcu1ulHpUQRAB1UJ8+N1Am3Mz4+xOByoQoSZf4D+CpkA==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "aix"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/android-arm": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.25.12.tgz",
      "integrity": "sha512-VJ+sKvNA/GE7Ccacc9Cha7bpS8nyzVv0jdVgwNDaR4gDMC/2TTRc33Ip8qrNYUcpkOHUT5OZ0bUcNNVZQ9RLlg==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/android-arm64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.25.12.tgz",
      "integrity": "sha512-6AAmLG7zwD1Z159jCKPvAxZd4y/VTO0VkprYy+3N2FtJ8+BQWFXU+OxARIwA46c5tdD9SsKGZ/1ocqBS/gAKHg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/android-x64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.25.12.tgz",
      "integrity": "sha512-5jbb+2hhDHx5phYR2By8GTWEzn6I9UqR11Kwf22iKbNpYrsmRB18aX/9ivc5cabcUiAT/wM+YIZ6SG9QO6a8kg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/darwin-arm64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.25.12.tgz",
      "integrity": "sha512-N3zl+lxHCifgIlcMUP5016ESkeQjLj/959RxxNYIthIg+CQHInujFuXeWbWMgnTo4cp5XVHqFPmpyu9J65C1Yg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/darwin-x64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.25.12.tgz",
      "integrity": "sha512-HQ9ka4Kx21qHXwtlTUVbKJOAnmG1ipXhdWTmNXiPzPfWKpXqASVcWdnf2bnL73wgjNrFXAa3yYvBSd9pzfEIpA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/freebsd-arm64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.25.12.tgz",
      "integrity": "sha512-gA0Bx759+7Jve03K1S0vkOu5Lg/85dou3EseOGUes8flVOGxbhDDh/iZaoek11Y8mtyKPGF3vP8XhnkDEAmzeg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/freebsd-x64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.25.12.tgz",
      "integrity": "sha512-TGbO26Yw2xsHzxtbVFGEXBFH0FRAP7gtcPE7P5yP7wGy7cXK2oO7RyOhL5NLiqTlBh47XhmIUXuGciXEqYFfBQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-arm": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.25.12.tgz",
      "integrity": "sha512-lPDGyC1JPDou8kGcywY0YILzWlhhnRjdof3UlcoqYmS9El818LLfJJc3PXXgZHrHCAKs/Z2SeZtDJr5MrkxtOw==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-arm64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.25.12.tgz",
      "integrity": "sha512-8bwX7a8FghIgrupcxb4aUmYDLp8pX06rGh5HqDT7bB+8Rdells6mHvrFHHW2JAOPZUbnjUpKTLg6ECyzvas2AQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-ia32": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.25.12.tgz",
      "integrity": "sha512-0y9KrdVnbMM2/vG8KfU0byhUN+EFCny9+8g202gYqSSVMonbsCfLjUO+rCci7pM0WBEtz+oK/PIwHkzxkyharA==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-loong64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.25.12.tgz",
      "integrity": "sha512-h///Lr5a9rib/v1GGqXVGzjL4TMvVTv+s1DPoxQdz7l/AYv6LDSxdIwzxkrPW438oUXiDtwM10o9PmwS/6Z0Ng==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-mips64el": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.25.12.tgz",
      "integrity": "sha512-iyRrM1Pzy9GFMDLsXn1iHUm18nhKnNMWscjmp4+hpafcZjrr2WbT//d20xaGljXDBYHqRcl8HnxbX6uaA/eGVw==",
      "cpu": [
        "mips64el"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-ppc64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.25.12.tgz",
      "integrity": "sha512-9meM/lRXxMi5PSUqEXRCtVjEZBGwB7P/D4yT8UG/mwIdze2aV4Vo6U5gD3+RsoHXKkHCfSxZKzmDssVlRj1QQA==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-riscv64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.25.12.tgz",
      "integrity": "sha512-Zr7KR4hgKUpWAwb1f3o5ygT04MzqVrGEGXGLnj15YQDJErYu/BGg+wmFlIDOdJp0PmB0lLvxFIOXZgFRrdjR0w==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-s390x": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.25.12.tgz",
      "integrity": "sha512-MsKncOcgTNvdtiISc/jZs/Zf8d0cl/t3gYWX8J9ubBnVOwlk65UIEEvgBORTiljloIWnBzLs4qhzPkJcitIzIg==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/linux-x64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.25.12.tgz",
      "integrity": "sha512-uqZMTLr/zR/ed4jIGnwSLkaHmPjOjJvnm6TVVitAa08SLS9Z0VM8wIRx7gWbJB5/J54YuIMInDquWyYvQLZkgw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/netbsd-arm64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-arm64/-/netbsd-arm64-0.25.12.tgz",
      "integrity": "sha512-xXwcTq4GhRM7J9A8Gv5boanHhRa/Q9KLVmcyXHCTaM4wKfIpWkdXiMog/KsnxzJ0A1+nD+zoecuzqPmCRyBGjg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/netbsd-x64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.25.12.tgz",
      "integrity": "sha512-Ld5pTlzPy3YwGec4OuHh1aCVCRvOXdH8DgRjfDy/oumVovmuSzWfnSJg+VtakB9Cm0gxNO9BzWkj6mtO1FMXkQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/openbsd-arm64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-arm64/-/openbsd-arm64-0.25.12.tgz",
      "integrity": "sha512-fF96T6KsBo/pkQI950FARU9apGNTSlZGsv1jZBAlcLL1MLjLNIWPBkj5NlSz8aAzYKg+eNqknrUJ24QBybeR5A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/openbsd-x64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.25.12.tgz",
      "integrity": "sha512-MZyXUkZHjQxUvzK7rN8DJ3SRmrVrke8ZyRusHlP+kuwqTcfWLyqMOE3sScPPyeIXN/mDJIfGXvcMqCgYKekoQw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/openharmony-arm64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/openharmony-arm64/-/openharmony-arm64-0.25.12.tgz",
      "integrity": "sha512-rm0YWsqUSRrjncSXGA7Zv78Nbnw4XL6/dzr20cyrQf7ZmRcsovpcRBdhD43Nuk3y7XIoW2OxMVvwuRvk9XdASg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/sunos-x64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.25.12.tgz",
      "integrity": "sha512-3wGSCDyuTHQUzt0nV7bocDy72r2lI33QL3gkDNGkod22EsYl04sMf0qLb8luNKTOmgF/eDEDP5BFNwoBKH441w==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "sunos"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/win32-arm64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.25.12.tgz",
      "integrity": "sha512-rMmLrur64A7+DKlnSuwqUdRKyd3UE7oPJZmnljqEptesKM8wx9J8gx5u0+9Pq0fQQW8vqeKebwNXdfOyP+8Bsg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/win32-ia32": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.25.12.tgz",
      "integrity": "sha512-HkqnmmBoCbCwxUKKNPBixiWDGCpQGVsrQfJoVGYLPT41XWF8lHuE5N6WhVia2n4o5QK5M4tYr21827fNhi4byQ==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/@esbuild/win32-x64": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.25.12.tgz",
      "integrity": "sha512-alJC0uCZpTFrSL0CCDjcgleBXPnCrEAhTBILpeAp7M/OFgoqtAetfBzX0xM00MUsVVPpVjlPuMbREqnZCXaTnA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/vite/node_modules/esbuild": {
      "version": "0.25.12",
      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.25.12.tgz",
      "integrity": "sha512-bbPBYYrtZbkt6Os6FiTLCTFxvq4tt3JKall1vRwshA3fdVztsLAatFaZobhkBC8/BrPetoa0oksYoKXoG4ryJg==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "bin": {
        "esbuild": "bin/esbuild"
      },
      "engines": {
        "node": ">=18"
      },
      "optionalDependencies": {
        "@esbuild/aix-ppc64": "0.25.12",
        "@esbuild/android-arm": "0.25.12",
        "@esbuild/android-arm64": "0.25.12",
        "@esbuild/android-x64": "0.25.12",
        "@esbuild/darwin-arm64": "0.25.12",
        "@esbuild/darwin-x64": "0.25.12",
        "@esbuild/freebsd-arm64": "0.25.12",
        "@esbuild/freebsd-x64": "0.25.12",
        "@esbuild/linux-arm": "0.25.12",
        "@esbuild/linux-arm64": "0.25.12",
        "@esbuild/linux-ia32": "0.25.12",
        "@esbuild/linux-loong64": "0.25.12",
        "@esbuild/linux-mips64el": "0.25.12",
        "@esbuild/linux-ppc64": "0.25.12",
        "@esbuild/linux-riscv64": "0.25.12",
        "@esbuild/linux-s390x": "0.25.12",
        "@esbuild/linux-x64": "0.25.12",
        "@esbuild/netbsd-arm64": "0.25.12",
        "@esbuild/netbsd-x64": "0.25.12",
        "@esbuild/openbsd-arm64": "0.25.12",
        "@esbuild/openbsd-x64": "0.25.12",
        "@esbuild/openharmony-arm64": "0.25.12",
        "@esbuild/sunos-x64": "0.25.12",
        "@esbuild/win32-arm64": "0.25.12",
        "@esbuild/win32-ia32": "0.25.12",
        "@esbuild/win32-x64": "0.25.12"
      }
    },
    "node_modules/zod": {
      "version": "3.25.76",
      "resolved": "https://registry.npmjs.org/zod/-/zod-3.25.76.tgz",
      "integrity": "sha512-gzUt/qt81nXsFGKIFcC3YnfEAx5NkunCfnDlvuBSSFS02bcXu4Lmea0AFIUwbLWxWPx3d9p8S5QoaujKcNQxcQ==",
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/colinhacks"
      }
    }
  }
}
`,
    },
    {
      path: 'package.json',
      language: 'json',
      description: 'Kompletna konfiguracja projektu Capstone: Express, Prisma, Zod, JWT, React 19 oraz testy node:test.',
      code: `{
  "name": "capstone-fullstack-production",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev:server": "tsx watch server/src/index.ts",
    "dev:client": "vite",
    "test": "tsx --test server/src/**/*.test.ts",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate deploy",
    "build": "tsc -p tsconfig.json && vite build",
    "start": "node dist/server/src/index.js"
  },
  "dependencies": {
    "prisma": "^6.2.1",
    "@prisma/client": "^6.2.1",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "helmet": "^8.0.0",
    "jsonwebtoken": "^9.0.2",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/jsonwebtoken": "^9.0.7",
    "@types/node": "^22.10.5",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tsx": "^4.19.2",
    "typescript": "^5.7.3",
    "vite": "^6.0.7"
  }
}`
    },
    {
      path: 'tsconfig.json',
      language: 'json',
      description: 'Konfiguracja TypeScript dla monorepo Capstone (backend Express + frontend React).',
      code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["server/src/**/*", "client/src/**/*"]
}`
    },
    {
      path: '.env.example',
      language: 'bash',
      description: 'Zmienne środowiskowe produkcji: PostgreSQL, sekret JWT, CORS i środowisko Node.',
      code: `NODE_ENV=production
PORT=8080
DATABASE_URL=postgresql://capstone:strong_password_here@postgres:5432/capstone_db
JWT_SECRET=replace_with_at_least_32_characters_random_secret
CORS_ORIGIN=https://app.example.com`
    },
    {
      path: 'prisma/schema.prisma',
      language: 'prisma',
      description: 'Schemat Prisma: użytkownicy RBAC, zasoby robocze oraz niezmienny dziennik audytowy (AuditLog).',
      code: `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  USER
  ADMIN
}

enum ItemStatus {
  DRAFT
  IN_PROGRESS
  DEPLOYED
}

model User {
  id           String          @id @default(uuid())
  email        String          @unique
  passwordHash String
  fullName     String
  role         UserRole        @default(USER)
  items        WorkspaceItem[]
  auditLogs    AuditLog[]
  createdAt    DateTime        @default(now())
}

model WorkspaceItem {
  id          String     @id @default(uuid())
  title       String
  summary     String
  status      ItemStatus @default(DRAFT)
  ownerId     String
  owner       User       @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  @@index([ownerId, status])
}

model AuditLog {
  id        String   @id @default(uuid())
  actorId   String
  actor     User     @relation(fields: [actorId], references: [id], onDelete: Cascade)
  action    String
  targetId  String?
  createdAt DateTime @default(now())

  @@index([createdAt])
}`
    },
    {
      path: 'server/src/middleware/auth.ts',
      language: 'typescript',
      description: 'Uwierzytelnianie JWT Bearer oraz kontrola ról RBAC (USER / ADMIN).',
      code: `import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUser {
  sub: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('Brak bezpiecznego JWT_SECRET (min. 16 znaków).');
  }
  return secret;
}

export function verifyAccessToken(token: string): AuthUser {
  return jwt.verify(token, getJwtSecret()) as AuthUser;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Wymagany nagłówek Authorization: Bearer <token>' });
    return;
  }

  try {
    req.user = verifyAccessToken(header.slice(7));
    next();
  } catch {
    res.status(401).json({ error: 'Token jest nieprawidłowy lub wygasł.' });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ error: 'Wymagane uprawnienia administratora.' });
    return;
  }
  next();
}`
    },
    {
      path: 'server/src/routes/items.ts',
      language: 'typescript',
      description: 'Walidowane przez Zod endpointy CRUD zasobów z ochroną własności (IDOR) i logiem audytowym dla administratora.',
      code: `import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

export const createItemSchema = z.object({
  title: z.string().trim().min(3, 'Tytuł musi mieć co najmniej 3 znaki').max(120),
  summary: z.string().trim().min(5, 'Opis musi mieć co najmniej 5 znaków').max(1000),
  status: z.enum(['DRAFT', 'IN_PROGRESS', 'DEPLOYED']).default('DRAFT')
});

export function canAccessItem(user: { sub: string; role: 'USER' | 'ADMIN' }, ownerId: string): boolean {
  return user.role === 'ADMIN' || user.sub === ownerId;
}

export function createItemsRouter(prisma: PrismaClient): Router {
  const router = Router();

  router.get('/', requireAuth, async (req, res) => {
    const where = req.user!.role === 'ADMIN' ? {} : { ownerId: req.user!.sub };
    const items = await prisma.workspaceItem.findMany({
      where,
      orderBy: { updatedAt: 'desc' }
    });
    res.json({ items });
  });

  router.post('/', requireAuth, async (req, res) => {
    const parsed = createItemSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Błąd walidacji danych', details: parsed.error.flatten() });
      return;
    }

    const item = await prisma.workspaceItem.create({
      data: {
        ...parsed.data,
        ownerId: req.user!.sub
      }
    });

    await prisma.auditLog.create({
      data: { actorId: req.user!.sub, action: 'ITEM_CREATED', targetId: item.id }
    });

    res.status(201).json({ item });
  });

  router.delete('/:id', requireAuth, async (req, res) => {
    const existing = await prisma.workspaceItem.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      res.status(404).json({ error: 'Element nie istnieje.' });
      return;
    }

    if (!canAccessItem(req.user!, existing.ownerId)) {
      res.status(403).json({ error: 'Brak uprawnień do usunięcia tego zasobu.' });
      return;
    }

    await prisma.workspaceItem.delete({ where: { id: existing.id } });
    await prisma.auditLog.create({
      data: { actorId: req.user!.sub, action: 'ITEM_DELETED', targetId: existing.id }
    });

    res.status(204).send();
  });

  router.get('/admin/audit', requireAuth, requireAdmin, async (_req, res) => {
    const logs = await prisma.auditLog.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { email: true, role: true } } }
    });
    res.json({ logs });
  });

  return router;
}`
    },
    {
      path: 'server/src/index.ts',
      language: 'typescript',
      description: 'Produkcyjny punkt wejścia Express: Helmet, CORS, /api/health ze sprawdzeniem bazy, serwowanie klienta i graceful shutdown.',
      code: `import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PrismaClient } from '@prisma/client';
import { createItemsRouter } from './routes/items.js';

const app = express();
const prisma = new PrismaClient();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || true, credentials: true }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw\`SELECT 1\`;
    res.status(200).json({
      status: 'healthy',
      database: 'up',
      timestamp: new Date().toISOString()
    });
  } catch {
    res.status(503).json({ status: 'unhealthy', database: 'down' });
  }
});

app.use('/api/items', createItemsRouter(prisma));

const clientDist = path.resolve(process.cwd(), 'dist/client');
app.use(express.static(clientDist));
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

const PORT = Number(process.env.PORT || 8080);
const server = app.listen(PORT, () => {
  console.log(\`[Capstone] Serwer produkcyjny uruchomiony na porcie \${PORT}\`);
});

async function gracefulShutdown(signal: string) {
  console.log(\`[Capstone] Otrzymano sygnał \${signal}, zamykanie połączeń...\`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));`
    },
    {
      path: 'server/src/routes/items.test.ts',
      language: 'typescript',
      description: 'Testy jednostkowe node:test weryfikujące walidację Zod oraz ochronę dostępu IDOR/RBAC.',
      code: `import assert from 'node:assert/strict';
import test from 'node:test';
import { canAccessItem, createItemSchema } from './items.js';

test('createItemSchema akceptuje poprawny wpis i ustawia domyślny status DRAFT', () => {
  const result = createItemSchema.safeParse({
    title: 'Wdrożenie klastra PostgreSQL',
    summary: 'Konfiguracja kopii zapasowych oraz monitoringu healthcheck.'
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.status, 'DRAFT');
  }
});

test('createItemSchema odrzuca zbyt krótki tytuł', () => {
  const result = createItemSchema.safeParse({ title: 'AB', summary: 'Poprawny opis zadania' });
  assert.equal(result.success, false);
});

test('canAccessItem blokuje dostęp innego użytkownika (IDOR), ale przepuszcza właściciela i ADMINA', () => {
  assert.equal(canAccessItem({ sub: 'user-1', role: 'USER' }, 'user-1'), true);
  assert.equal(canAccessItem({ sub: 'user-2', role: 'USER' }, 'user-1'), false);
  assert.equal(canAccessItem({ sub: 'admin-1', role: 'ADMIN' }, 'user-1'), true);
});`
    },
    {
      path: 'client/src/App.tsx',
      language: 'tsx',
      description: 'Panel klienta React dla projektu Capstone: lista zasobów, dodawanie/usuwanie wpisów oraz podgląd dziennika audytu.',
      code: `import React, { useEffect, useState } from 'react';

interface WorkspaceItem {
  id: string;
  title: string;
  summary: string;
  status: 'DRAFT' | 'IN_PROGRESS' | 'DEPLOYED';
}

interface AuditEntry {
  id: string;
  action: string;
  targetId: string | null;
  createdAt: string;
  actor: { email: string; role: string };
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('capstone_jwt') || '');
  const [tab, setTab] = useState<'items' | 'audit'>('items');
  const [items, setItems] = useState<WorkspaceItem[]>([]);
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState<string | null>(null);

  const headers = {
    'Content-Type': 'application/json',
    Authorization: \`Bearer \${token}\`
  };

  const fetchItems = async () => {
    if (!token) return;
    const res = await fetch('/api/items', { headers });
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
    } else {
      setError('Błąd autoryzacji — sprawdź token JWT.');
    }
  };

  const fetchAudit = async () => {
    if (!token) return;
    const res = await fetch('/api/items/admin/audit', { headers });
    if (res.ok) {
      const data = await res.json();
      setLogs(data.logs || []);
      setError(null);
    } else {
      setError('Dziennik audytu wymaga roli ADMIN.');
    }
  };

  useEffect(() => {
    if (tab === 'items') fetchItems();
    else fetchAudit();
  }, [tab, token]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/items', {
      method: 'POST',
      headers,
      body: JSON.stringify({ title, summary, status: 'IN_PROGRESS' })
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Nie udało się utworzyć wpisu');
      return;
    }
    setTitle('');
    setSummary('');
    await fetchItems();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(\`/api/items/\${id}\`, { method: 'DELETE', headers });
    if (res.ok) setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: 24, fontFamily: 'Inter, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>Capstone Production Dashboard</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => setTab('items')}>Zasoby</button>
          <button type="button" onClick={() => setTab('audit')}>Audit Log (Admin)</button>
        </div>
      </header>

      <div style={{ marginBottom: 16 }}>
        <input
          type="password"
          placeholder="Wklej token JWT Bearer"
          value={token}
          onChange={(e) => {
            setToken(e.target.value);
            localStorage.setItem('capstone_jwt', e.target.value);
          }}
          style={{ width: '100%', padding: 8 }}
        />
      </div>

      {error && <p role="alert">{error}</p>}

      {tab === 'items' ? (
        <>
          <form onSubmit={handleCreate} style={{ display: 'grid', gap: 10, marginBottom: 20 }}>
            <input required minLength={3} placeholder="Tytuł wdrożenia" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea required minLength={5} placeholder="Krótki opis techniczny" value={summary} onChange={(e) => setSummary(e.target.value)} />
            <button type="submit">Dodaj zasób</button>
          </form>

          <ul style={{ display: 'grid', gap: 10, listStyle: 'none', padding: 0 }}>
            {items.map((item) => (
              <li key={item.id} style={{ border: '1px solid #334155', borderRadius: 10, padding: 14, display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <strong>{item.title}</strong> <small>[{item.status}]</small>
                  <p>{item.summary}</p>
                </div>
                <button type="button" onClick={() => handleDelete(item.id)}>Usuń</button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <ul>
          {logs.map((log) => (
            <li key={log.id}>
              [{new Date(log.createdAt).toLocaleString('pl-PL')}] <strong>{log.action}</strong> — {log.actor.email}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}`
    },
    {
      path: 'Dockerfile',
      language: 'docker',
      description: 'Wielostopniowy obraz produkcyjny Node 22 Alpine z użytkownikiem bez uprawnień root i HEALTHCHECK.',
      code: `# Stage 1: Build
FROM node:22-alpine AS builder
RUN apk add --no-cache openssl
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY prisma ./prisma
RUN npx prisma generate
COPY . .
RUN npm run build

# Stage 2: Minimal Production Runtime
FROM node:22-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/dist ./dist

USER appuser
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server/src/index.js"]`
    },
    {
      path: 'docker-compose.yml',
      language: 'yaml',
      description: 'Orkiestracja produkcyjna: PostgreSQL 16 (z healthcheckiem), aplikacja Node.js oraz Reverse Proxy Nginx.',
      code: `services:
  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: capstone
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:-strong_password_here}
      POSTGRES_DB: capstone_db
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U capstone -d capstone_db"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    build: .
    restart: unless-stopped
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      NODE_ENV: production
      PORT: 8080
      DATABASE_URL: postgresql://capstone:\${POSTGRES_PASSWORD:-strong_password_here}@postgres:5432/capstone_db
      JWT_SECRET: \${JWT_SECRET:-replace_with_32_char_production_secret}
    expose:
      - "8080"

  nginx:
    image: nginx:1.27-alpine
    restart: unless-stopped
    depends_on:
      - app
    ports:
      - "80:80"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro

volumes:
  pg_data:`
    },
    {
      path: 'nginx/default.conf',
      language: 'bash',
      description: 'Konfiguracja Reverse Proxy Nginx z kompresją gzip, nagłówkami bezpieczeństwa oraz obsługą WebSocket.',
      code: `server {
  listen 80;
  server_name _;

  gzip on;
  gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
  gzip_min_length 1024;

  add_header X-Frame-Options "SAMEORIGIN" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;

  location / {
    proxy_pass http://app:8080;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}`
    },
    {
      path: '.github/workflows/ci-cd.yml',
      language: 'yaml',
      description: 'Pipeline GitHub Actions uruchamiający testy jednostkowe, kompilację TypeScript oraz weryfikację obrazu Docker.',
      code: `name: Capstone CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test-and-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Instalacja zależności
        run: npm ci

      - name: Generowanie klienta Prisma
        run: npx prisma generate

      - name: Testy jednostkowe
        run: npm test

      - name: Budowanie aplikacji
        run: npm run build

      - name: Weryfikacja obrazu Docker
        run: docker build --target runner -t capstone-app:ci .`
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'Kompletna dokumentacja wdrożeniowa projektu dyplomowego Capstone (Docker, testy, migracje Prisma).',
      code: `# Capstone Full Stack Production App

Produkcyjna aplikacja Full-Stack przygotowana do wdrożenia kontenerowego: Express + TypeScript + Prisma + PostgreSQL 16 + React 19 + Nginx Reverse Proxy + GitHub Actions CI/CD.

## Uruchomienie lokalne z Docker Compose

\`\`\`bash
cp .env.example .env
docker compose up --build -d
\`\`\`

Po uruchomieniu aplikacja dostępna jest pod adresem \`http://localhost\`, a healthcheck pod \`http://localhost/api/health\`.

## Testy i development

\`\`\`bash
npm install
npx prisma generate
npm test
npm run dev:server
\`\`\`

## Lista kontrolna produkcji
- Wielostopniowy Dockerfile uruchamiany jako użytkownik bez uprawnień root (\`appuser\`).
- Automatyczne migracje Prisma przy starcie kontenera i graceful shutdown na \`SIGTERM\`.
- Ochrona przed IDOR i weryfikacja RBAC przetestowana w \`server/src/routes/items.test.ts\`.`
    }
  ]
};
