import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response, type NextFunction } from 'express';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_FILE = path.join(DATA_DIR, 'sugarcane-store.json');
const DEFAULT_MANAGER_NAME = 'مصطفى المدير';
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type ProductId = 'box-100g' | 'box-500g' | 'box-1kg' | 'box-2kg';
type StaffRole = 'manager' | 'worker';

interface StoredProduct {
  id: ProductId;
  priceEgp: number;
  originalPriceEgp: number | null;
  priceNote: string;
  description: string;
  available: boolean;
}

interface StoredOffer {
  enabled: boolean;
  headline: string;
  subtext: string;
  endsAt: string;
}

interface StoredStaffAccount {
  id: string;
  name: string;
  role: StaffRole;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface PersistedStore {
  version: 1;
  updatedAt: string;
  products: StoredProduct[];
  offer: StoredOffer;
  accounts: StoredStaffAccount[];
}

interface SessionRecord {
  token: string;
  user: {
    id: string;
    name: string;
    role: StaffRole;
    isEnvAccount?: boolean;
  };
  expiresAt: number;
}

const VALID_PRODUCT_IDS: ProductId[] = ['box-100g', 'box-500g', 'box-1kg', 'box-2kg'];

function defaultProducts(): StoredProduct[] {
  return [
    {
      id: 'box-100g',
      priceEgp: 20,
      originalPriceEgp: null,
      priceNote: 'سعر العبوة الفردية',
      description:
        'عبوة شفافة محكمة الإغلاق بشريط كرافت أنيق، مثالية للتجربة الفردية السريعة أو اصطحابها خارج المنزل مع شوكة خشبية صحية.',
      available: true,
    },
    {
      id: 'box-500g',
      priceEgp: 50,
      originalPriceEgp: 100,
      priceNote: 'عرض لفترة محدودة',
      description:
        'علبة كرافت عملية بنافذة عرض شفافة تحفظ قطع القصب الطازجة مرتبة وجاهزة للتقديم، اختيار مثالي للاستراحة أو الضيافة الخفيفة.',
      available: true,
    },
    {
      id: 'box-1kg',
      priceEgp: 100,
      originalPriceEgp: 200,
      priceNote: 'عرض لفترة محدودة',
      description:
        'الحجم المفضل للأسرة والمشاركة اليومية، قصب طازج مقشر ومقطع بانتظام داخل علبة كرافت متينة تحافظ على القوام والعصارة الطبيعية.',
      available: true,
    },
    {
      id: 'box-2kg',
      priceEgp: 200,
      originalPriceEgp: 400,
      priceNote: 'عرض لفترة محدودة',
      description:
        'عبوة كبيرة للتجمعات العائلية والضيافة الفاخرة والمناسبات، كمية وفيرة من قطع القصب الطازج المقشر والمغلف بعناية فائقة.',
      available: true,
    },
  ];
}

function defaultOffer(): StoredOffer {
  return {
    enabled: true,
    headline: 'عرض لفترة محدودة — الحق الكمية قبل ما العرض يخلص',
    subtext: 'خصومات حصرية تصل إلى 50% على العبوات طوال مدة العرض الحالي.',
    endsAt: new Date(Date.now() + ONE_WEEK_MS).toISOString(),
  };
}

function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, passwordHash: hash };
}

function verifyPassword(password: string, salt: string, storedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function verifyEnvPasscode(input: string, envSecret: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(envSecret).digest();
  return crypto.timingSafeEqual(a, b);
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function createInitialStore(): PersistedStore {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    products: defaultProducts(),
    offer: defaultOffer(),
    accounts: [],
  };
}

function saveStore(store: PersistedStore) {
  ensureDataDir();
  store.updatedAt = new Date().toISOString();
  const tmpFile = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, STORE_FILE);
}

function loadStore(): PersistedStore {
  ensureDataDir();
  if (!fs.existsSync(STORE_FILE)) {
    const initial = createInitialStore();
    saveStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;

    const baseProducts = defaultProducts();
    const incomingMap = new Map<string, Partial<StoredProduct>>();
    if (Array.isArray(parsed.products)) {
      for (const p of parsed.products) {
        if (p && typeof p.id === 'string') incomingMap.set(p.id, p);
      }
    }

    const products: StoredProduct[] = baseProducts.map((base) => {
      const p = incomingMap.get(base.id);
      if (!p) return base;
      return {
        id: base.id,
        priceEgp:
          typeof p.priceEgp === 'number' && Number.isFinite(p.priceEgp) && p.priceEgp >= 0
            ? p.priceEgp
            : base.priceEgp,
        originalPriceEgp:
          typeof p.originalPriceEgp === 'number' &&
          Number.isFinite(p.originalPriceEgp) &&
          p.originalPriceEgp > 0
            ? p.originalPriceEgp
            : p.originalPriceEgp === null
              ? null
              : base.originalPriceEgp,
        priceNote: typeof p.priceNote === 'string' ? p.priceNote.slice(0, 120) : base.priceNote,
        description:
          typeof p.description === 'string' && p.description.trim()
            ? p.description.slice(0, 400)
            : base.description,
        available: typeof p.available === 'boolean' ? p.available : base.available,
      };
    });

    const fallbackOffer = defaultOffer();
    const rawOffer = parsed.offer;
    const offer: StoredOffer = {
      enabled: typeof rawOffer?.enabled === 'boolean' ? rawOffer.enabled : fallbackOffer.enabled,
      headline:
        typeof rawOffer?.headline === 'string' && rawOffer.headline.trim()
          ? rawOffer.headline.trim().slice(0, 180)
          : fallbackOffer.headline,
      subtext:
        typeof rawOffer?.subtext === 'string'
          ? rawOffer.subtext.trim().slice(0, 260)
          : fallbackOffer.subtext,
      endsAt:
        typeof rawOffer?.endsAt === 'string' && !Number.isNaN(Date.parse(rawOffer.endsAt))
          ? rawOffer.endsAt
          : fallbackOffer.endsAt,
    };

    const accounts: StoredStaffAccount[] = Array.isArray(parsed.accounts)
      ? parsed.accounts.filter(
          (acc): acc is StoredStaffAccount =>
            acc &&
            typeof acc.id === 'string' &&
            typeof acc.name === 'string' &&
            (acc.role === 'manager' || acc.role === 'worker') &&
            typeof acc.salt === 'string' &&
            typeof acc.passwordHash === 'string'
        )
      : [];

    return {
      version: 1,
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      products,
      offer,
      accounts,
    };
  } catch {
    const recovered = createInitialStore();
    saveStore(recovered);
    return recovered;
  }
}

function toPublicStore(store: PersistedStore) {
  return {
    products: store.products,
    offer: store.offer,
    updatedAt: store.updatedAt,
  };
}

function toPublicAccount(account: StoredStaffAccount) {
  return {
    id: account.id,
    name: account.name,
    role: account.role,
    createdAt: account.createdAt,
  };
}

// Keep active store and in-memory sessions + simple login rate limiter
const store = loadStore();
const sessions = new Map<string, SessionRecord>();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 12;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) return true;
  return entry.count < MAX_ATTEMPTS;
}

function recordFailedAttempt(key: string) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearAttempts(key: string) {
  loginAttempts.delete(key);
}

function createSession(user: SessionRecord['user']): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    token,
    user,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

function readBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

interface AuthedRequest extends Request {
  session?: SessionRecord;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = readBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'يرجى تسجيل الدخول أولًا.' });
    return;
  }
  const session = sessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    if (session) sessions.delete(token);
    res.status(401).json({ error: 'انتهت جلسة الدخول، يرجى تسجيل الدخول مرة أخرى.' });
    return;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  req.session = session;
  next();
}

function requireManager(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.session || req.session.user.role !== 'manager') {
    res.status(403).json({ error: 'هذه الصلاحية مخصصة للمدير فقط.' });
    return;
  }
  next();
}

function sanitizePrice(val: unknown): number | null {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 100000) return null;
  return Math.round(num * 100) / 100;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public storefront data (prices, discounts, offer timer)
  app.get('/api/store', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(toPublicStore(store));
  });

  // Admin status (never exposes secrets or account list)
  app.get('/api/admin/status', (_req, res) => {
    const envPasscodeEnabled = getEnvPasscode().length > 0;
    const needsSetup = !envPasscodeEnabled && store.accounts.length === 0;
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      needsSetup,
      envPasscodeEnabled,
      defaultManagerName: DEFAULT_MANAGER_NAME,
    });
  });

  // One-time initial manager account claim (locks permanently once created or when env var is set)
  app.post('/api/admin/setup', (req, res) => {
    const envPasscodeEnabled = getEnvPasscode().length > 0;
    if (envPasscodeEnabled || store.accounts.length > 0) {
      res.status(403).json({ error: 'تم إعداد حساب المدير مسبقًا.' });
      return;
    }

    const nameRaw = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const passwordRaw = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const name = (nameRaw || DEFAULT_MANAGER_NAME).slice(0, 60);

    if (passwordRaw.length < 4 || passwordRaw.length > 64) {
      res.status(400).json({ error: 'كلمة المرور يجب أن تكون بين 4 و64 حرفًا أو رقمًا.' });
      return;
    }

    const { salt, passwordHash } = hashPassword(passwordRaw);
    const manager: StoredStaffAccount = {
      id: `mgr_${crypto.randomUUID()}`,
      name,
      role: 'manager',
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    store.accounts.push(manager);
    saveStore(store);

    const user = { id: manager.id, name: manager.name, role: manager.role };
    const token = createSession(user);
    res.status(201).json({ token, user, store: toPublicStore(store) });
  });

  // Login using either configured ADMIN_PASSCODE or saved hashed manager/worker account
  app.post('/api/admin/login', (req, res) => {
    const clientKey = req.ip || 'unknown';
    if (!checkRateLimit(clientKey)) {
      res.status(429).json({
        error: 'تم تجاوز عدد المحاولات المسموح به، يرجى الانتظار بضع دقائق.',
      });
      return;
    }

    const passwordRaw = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!passwordRaw) {
      res.status(400).json({ error: 'يرجى إدخال كلمة المرور.' });
      return;
    }

    const envSecret = getEnvPasscode();
    if (envSecret && verifyEnvPasscode(passwordRaw, envSecret)) {
      clearAttempts(clientKey);
      const user = {
        id: 'env_manager',
        name: DEFAULT_MANAGER_NAME,
        role: 'manager' as StaffRole,
        isEnvAccount: true,
      };
      const token = createSession(user);
      res.json({ token, user, store: toPublicStore(store) });
      return;
    }

    const matched = store.accounts.find((acc) =>
      verifyPassword(passwordRaw, acc.salt, acc.passwordHash)
    );

    if (!matched) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
      return;
    }

    clearAttempts(clientKey);
    const user = { id: matched.id, name: matched.name, role: matched.role };
    const token = createSession(user);
    res.json({ token, user, store: toPublicStore(store) });
  });

  app.get('/api/admin/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({
      user: req.session!.user,
      store: toPublicStore(store),
    });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = readBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // Update products (prices, crossed-out prices, notes, descriptions, availability)
  app.put('/api/admin/products', requireAuth, (req: AuthedRequest, res) => {
    const incoming = req.body?.products;
    if (!Array.isArray(incoming) || incoming.length === 0) {
      res.status(400).json({ error: 'بيانات المنتجات غير صالحة.' });
      return;
    }

    const updatedProducts = store.products.map((current) => ({ ...current }));

    for (const item of incoming) {
      if (!item || typeof item.id !== 'string') continue;
      if (!VALID_PRODUCT_IDS.includes(item.id as ProductId)) continue;

      const idx = updatedProducts.findIndex((p) => p.id === item.id);
      if (idx === -1) continue;

      const priceEgp = sanitizePrice(item.priceEgp);
      if (priceEgp === null) {
        res.status(400).json({ error: 'يرجى إدخال أسعار رقمية صحيحة.' });
        return;
      }

      let originalPriceEgp: number | null = null;
      if (
        item.originalPriceEgp !== null &&
        item.originalPriceEgp !== undefined &&
        String(item.originalPriceEgp).trim() !== ''
      ) {
        const parsedOld = sanitizePrice(item.originalPriceEgp);
        if (parsedOld === null) {
          res.status(400).json({ error: 'يرجى إدخال السعر السابق بشكل رقمي صحيح.' });
          return;
        }
        originalPriceEgp = parsedOld > 0 ? parsedOld : null;
      }

      updatedProducts[idx] = {
        ...updatedProducts[idx],
        priceEgp,
        originalPriceEgp,
        priceNote:
          typeof item.priceNote === 'string'
            ? item.priceNote.trim().slice(0, 120)
            : updatedProducts[idx].priceNote,
        description:
          typeof item.description === 'string' && item.description.trim()
            ? item.description.trim().slice(0, 400)
            : updatedProducts[idx].description,
        available:
          typeof item.available === 'boolean'
            ? item.available
            : updatedProducts[idx].available,
      };
    }

    store.products = updatedProducts;
    saveStore(store);
    res.json({ store: toPublicStore(store) });
  });

  // Reset products to requested default offer prices
  app.post('/api/admin/products/reset', requireAuth, requireManager, (_req, res) => {
    store.products = defaultProducts();
    saveStore(store);
    res.json({ store: toPublicStore(store) });
  });

  // Update limited-time offer banner & countdown timer
  app.put('/api/admin/offer', requireAuth, (req: AuthedRequest, res) => {
    const body = req.body ?? {};
    const enabled = typeof body.enabled === 'boolean' ? body.enabled : store.offer.enabled;
    const headline =
      typeof body.headline === 'string' && body.headline.trim()
        ? body.headline.trim().slice(0, 180)
        : store.offer.headline;
    const subtext =
      typeof body.subtext === 'string'
        ? body.subtext.trim().slice(0, 260)
        : store.offer.subtext;

    let endsAt = store.offer.endsAt;
    if (typeof body.endsAt === 'string' && body.endsAt.trim()) {
      const parsedMs = Date.parse(body.endsAt);
      if (Number.isNaN(parsedMs)) {
        res.status(400).json({ error: 'تاريخ انتهاء العرض غير صالح.' });
        return;
      }
      endsAt = new Date(parsedMs).toISOString();
    }

    store.offer = { enabled, headline, subtext, endsAt };
    saveStore(store);
    res.json({ store: toPublicStore(store) });
  });

  // List staff accounts (public metadata only — never hashes/salts)
  app.get('/api/admin/staff', requireAuth, requireManager, (_req, res) => {
    res.json({
      accounts: store.accounts.map(toPublicAccount),
      envPasscodeEnabled: getEnvPasscode().length > 0,
    });
  });

  // Add new worker or manager account
  app.post('/api/admin/staff', requireAuth, requireManager, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 60) : '';
    const password =
      typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const role: StaffRole = req.body?.role === 'manager' ? 'manager' : 'worker';

    if (!name) {
      res.status(400).json({ error: 'يرجى إدخال اسم الحساب.' });
      return;
    }
    if (password.length < 4 || password.length > 64) {
      res.status(400).json({ error: 'كلمة المرور يجب أن تكون بين 4 و64 حرفًا أو رقمًا.' });
      return;
    }

    const { salt, passwordHash } = hashPassword(password);
    const created: StoredStaffAccount = {
      id: `${role === 'manager' ? 'mgr' : 'wrk'}_${crypto.randomUUID()}`,
      name,
      role,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    store.accounts.push(created);
    saveStore(store);
    res.status(201).json({
      account: toPublicAccount(created),
      accounts: store.accounts.map(toPublicAccount),
    });
  });

  // Delete staff account (protect deleting the last manager if no env secret is set)
  app.delete('/api/admin/staff/:id', requireAuth, requireManager, (req, res) => {
    const id = req.params.id;
    const target = store.accounts.find((a) => a.id === id);
    if (!target) {
      res.status(404).json({ error: 'الحساب غير موجود.' });
      return;
    }

    const remainingManagers = store.accounts.filter(
      (a) => a.role === 'manager' && a.id !== id
    ).length;
    if (target.role === 'manager' && remainingManagers === 0 && getEnvPasscode().length === 0) {
      res.status(400).json({ error: 'لا يمكن حذف آخر حساب مدير.' });
      return;
    }

    store.accounts = store.accounts.filter((a) => a.id !== id);
    saveStore(store);

    // Revoke active sessions belonging to the removed account
    for (const [token, session] of sessions.entries()) {
      if (session.user.id === id) sessions.delete(token);
    }

    res.json({ accounts: store.accounts.map(toPublicAccount) });
  });

  // Change password for logged-in saved account
  app.post('/api/admin/change-password', requireAuth, (req: AuthedRequest, res) => {
    const user = req.session!.user;
    if (user.isEnvAccount) {
      res.status(400).json({
        error: 'كلمة مرور البيئة تُعدّل من إعدادات الأسرار (ADMIN_PASSCODE).',
      });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

    if (newPassword.length < 4 || newPassword.length > 64) {
      res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون بين 4 و64 حرفًا أو رقمًا.' });
      return;
    }

    const account = store.accounts.find((a) => a.id === user.id);
    if (!account) {
      res.status(404).json({ error: 'الحساب غير موجود.' });
      return;
    }

    if (!verifyPassword(currentPassword, account.salt, account.passwordHash)) {
      res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة.' });
      return;
    }

    const { salt, passwordHash } = hashPassword(newPassword);
    account.salt = salt;
    account.passwordHash = passwordHash;
    saveStore(store);
    res.json({ ok: true });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'المسار المطلوب غير موجود.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`THE BEST SUGARCANE server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
