import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { PRODUCTS } from './src/data/products.ts';
import type { OrderRecord } from './src/types/store.ts';
import {
  computeAuthoritativeOrder,
  type InitializePaymentPayload,
  sanitizeOriginUrl,
} from './src/utils/paymentLogic.ts';

interface PendingOrderEntry {
  order: OrderRecord;
  gateway: 'paystack' | 'stripe' | 'cod';
  gatewaySessionId?: string;
}

const pendingOrders = new Map<string, PendingOrderEntry>();

function getAppOrigin(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return sanitizeOriginUrl(process.env.APP_URL);
  }
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0] || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0] || req.get('host') || 'localhost:3000';
  return sanitizeOriginUrl(`${proto}://${host}`);
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.set('trust proxy', true);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/payments/config', (_req, res) => {
    const paystackEnabled = Boolean(process.env.PAYSTACK_SECRET_KEY?.trim());
    const stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
    const currency = (process.env.PAYMENT_CURRENCY || 'USD').trim().toUpperCase();

    res.json({
      currency,
      gateways: {
        paystack: paystackEnabled,
        stripe: stripeEnabled,
        cod: true,
      },
    });
  });

  app.post('/api/payments/initialize', async (req, res) => {
    const payload = req.body as InitializePaymentPayload;
    const computed = computeAuthoritativeOrder(payload, PRODUCTS);

    if (!computed.ok) {
      res.status(400).json({ error: computed.error });
      return;
    }

    const { items, totals } = computed.summary;
    const reference = `ADM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const origin = getAppOrigin(req);
    const currency = (process.env.PAYMENT_CURRENCY || 'USD').trim().toUpperCase();

    const baseOrder: OrderRecord = {
      id: reference,
      createdAt: new Date().toISOString(),
      customerName: payload.customer.customerName.trim(),
      email: payload.customer.email.trim(),
      phone: payload.customer.phone.trim(),
      address: payload.customer.address.trim(),
      city: payload.customer.city.trim(),
      paymentMethod: payload.gateway === 'cod' ? 'cod' : 'card',
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        variant: item.variant,
        price: item.unitPrice,
        quantity: item.quantity,
        image: item.image,
      })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      status:
        payload.gateway === 'cod'
          ? 'Confirmed — Cash on Delivery'
          : 'Awaiting Payment Verification',
    };

    if (payload.gateway === 'cod') {
      pendingOrders.set(reference, { order: baseOrder, gateway: 'cod' });
      res.json({ mode: 'confirmed', order: baseOrder });
      return;
    }

    if (payload.gateway === 'paystack') {
      const paystackKey = process.env.PAYSTACK_SECRET_KEY?.trim();
      if (!paystackKey) {
        res.status(503).json({
          requiresConfiguration: true,
          gateway: 'paystack',
          envVar: 'PAYSTACK_SECRET_KEY',
          error:
            'Paystack live checkout requires PAYSTACK_SECRET_KEY to be configured in AI Studio Secrets.',
        });
        return;
      }

      try {
        const callbackUrl = `${origin}/cart?gateway=paystack&reference=${encodeURIComponent(reference)}`;
        const paystackResp = await fetch('https://api.paystack.co/transaction/initialize', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${paystackKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: baseOrder.email,
            amount: Math.round(totals.total * 100),
            currency,
            reference,
            callback_url: callbackUrl,
            metadata: {
              customerName: baseOrder.customerName,
              phone: baseOrder.phone,
              orderId: reference,
            },
          }),
        });

        const paystackData = (await paystackResp.json()) as {
          status?: boolean;
          message?: string;
          data?: { authorization_url?: string; reference?: string };
        };

        if (!paystackResp.ok || !paystackData.status || !paystackData.data?.authorization_url) {
          res.status(502).json({
            error: paystackData.message || 'Unable to initialize Paystack checkout session.',
          });
          return;
        }

        pendingOrders.set(reference, {
          order: baseOrder,
          gateway: 'paystack',
          gatewaySessionId: paystackData.data.reference || reference,
        });

        res.json({
          mode: 'redirect',
          gateway: 'paystack',
          reference,
          authorizationUrl: paystackData.data.authorization_url,
        });
      } catch {
        res.status(502).json({ error: 'Network error communicating with Paystack.' });
      }
      return;
    }

    if (payload.gateway === 'stripe') {
      const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
      if (!stripeKey) {
        res.status(503).json({
          requiresConfiguration: true,
          gateway: 'stripe',
          envVar: 'STRIPE_SECRET_KEY',
          error:
            'Stripe live checkout requires STRIPE_SECRET_KEY to be configured in AI Studio Secrets.',
        });
        return;
      }

      try {
        const params = new URLSearchParams();
        params.set('mode', 'payment');
        params.set('customer_email', baseOrder.email);
        params.set(
          'success_url',
          `${origin}/cart?gateway=stripe&reference=${encodeURIComponent(reference)}&session_id={CHECKOUT_SESSION_ID}`
        );
        params.set('cancel_url', `${origin}/cart?cancelled=1`);
        params.set('client_reference_id', reference);
        params.set('line_items[0][price_data][currency]', currency.toLowerCase());
        params.set('line_items[0][price_data][unit_amount]', String(Math.round(totals.total * 100)));
        params.set(
          'line_items[0][price_data][product_data][name]',
          `ADM Communication Order ${reference}`
        );
        params.set('line_items[0][quantity]', '1');

        const stripeResp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });

        const stripeData = (await stripeResp.json()) as {
          id?: string;
          url?: string;
          error?: { message?: string };
        };

        if (!stripeResp.ok || !stripeData.url || !stripeData.id) {
          res.status(502).json({
            error: stripeData.error?.message || 'Unable to initialize Stripe Checkout session.',
          });
          return;
        }

        pendingOrders.set(reference, {
          order: baseOrder,
          gateway: 'stripe',
          gatewaySessionId: stripeData.id,
        });

        res.json({
          mode: 'redirect',
          gateway: 'stripe',
          reference,
          authorizationUrl: stripeData.url,
        });
      } catch {
        res.status(502).json({ error: 'Network error communicating with Stripe.' });
      }
    }
  });

  app.get('/api/payments/verify', async (req, res) => {
    const gateway = String(req.query.gateway || '');
    const reference = String(req.query.reference || '');
    const sessionId = String(req.query.session_id || '');

    const entry = pendingOrders.get(reference);
    if (!entry) {
      res.status(404).json({ error: 'Order reference not found or expired.' });
      return;
    }

    if (gateway === 'paystack' && entry.gateway === 'paystack') {
      const paystackKey = process.env.PAYSTACK_SECRET_KEY?.trim();
      if (!paystackKey) {
        res.status(503).json({ error: 'Paystack key not configured.' });
        return;
      }

      try {
        const verifyResp = await fetch(
          `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
          {
            headers: {
              Authorization: `Bearer ${paystackKey}`,
            },
          }
        );
        const verifyData = (await verifyResp.json()) as {
          status?: boolean;
          data?: { status?: string; amount?: number };
        };

        if (
          !verifyResp.ok ||
          !verifyData.status ||
          verifyData.data?.status !== 'success' ||
          Number(verifyData.data?.amount) < Math.round(entry.order.total * 100)
        ) {
          res.status(402).json({ error: 'Payment was not completed or amount mismatch.' });
          return;
        }

        entry.order.status = 'Paid via Paystack — Preparing Shipment';
        pendingOrders.delete(reference);
        res.json({ verified: true, order: entry.order });
      } catch {
        res.status(502).json({ error: 'Failed to verify Paystack transaction.' });
      }
      return;
    }

    if (gateway === 'stripe' && entry.gateway === 'stripe') {
      const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
      if (!stripeKey) {
        res.status(503).json({ error: 'Stripe key not configured.' });
        return;
      }

      const targetSession = sessionId || entry.gatewaySessionId || '';
      if (!targetSession) {
        res.status(400).json({ error: 'Missing Stripe session identifier.' });
        return;
      }

      try {
        const verifyResp = await fetch(
          `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(targetSession)}`,
          {
            headers: {
              Authorization: `Bearer ${stripeKey}`,
            },
          }
        );
        const verifyData = (await verifyResp.json()) as {
          payment_status?: string;
          client_reference_id?: string;
        };

        if (
          !verifyResp.ok ||
          verifyData.payment_status !== 'paid' ||
          verifyData.client_reference_id !== reference
        ) {
          res.status(402).json({ error: 'Stripe payment has not been completed.' });
          return;
        }

        entry.order.status = 'Paid via Stripe — Preparing Shipment';
        pendingOrders.delete(reference);
        res.json({ verified: true, order: entry.order });
      } catch {
        res.status(502).json({ error: 'Failed to verify Stripe session.' });
      }
      return;
    }

    res.status(400).json({ error: 'Invalid payment verification parameters.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ADM Communication server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
