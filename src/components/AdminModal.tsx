import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Tag,
  Users,
  KeyRound,
} from 'lucide-react';
import type {
  AdminSessionUser,
  AdminStatusResponse,
  OfferConfig,
  Product,
  ProductEditableFields,
  ProductId,
  StaffAccountPublic,
  StaffRole,
  StorePublicResponse,
} from '../types';
import { formatEgp, getDiscountPercent } from '../data/products';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  offer: OfferConfig;
  onStoreUpdated: (store: StorePublicResponse) => void;
}

type AdminTab = 'products' | 'offer' | 'accounts';

function toLocalDateTimeInput(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function AdminModal({
  isOpen,
  onClose,
  products,
  offer,
  onStoreUpdated,
}: AdminModalProps) {
  const [statusLoading, setStatusLoading] = useState(false);
  const [adminStatus, setAdminStatus] = useState<AdminStatusResponse | null>(null);
  // Session token lives strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminSessionUser | null>(null);

  // Auth forms
  const [setupName, setSetupName] = useState('مصطفى المدير');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Editable products draft
  const [draftProducts, setDraftProducts] = useState<
    Array<{
      id: ProductId;
      name: string;
      weightLabel: string;
      priceEgp: string;
      originalPriceEgp: string;
      priceNote: string;
      description: string;
      available: boolean;
    }>
  >([]);
  const [savingProducts, setSavingProducts] = useState(false);

  // Editable offer draft
  const [draftOfferEnabled, setDraftOfferEnabled] = useState(offer.enabled);
  const [draftOfferHeadline, setDraftOfferHeadline] = useState(offer.headline);
  const [draftOfferSubtext, setDraftOfferSubtext] = useState(offer.subtext);
  const [draftOfferEndsAt, setDraftOfferEndsAt] = useState(
    toLocalDateTimeInput(offer.endsAt)
  );
  const [savingOffer, setSavingOffer] = useState(false);

  // Staff accounts state
  const [accounts, setAccounts] = useState<StaffAccountPublic[]>([]);
  const [envPasscodeEnabled, setEnvPasscodeEnabled] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('worker');
  const [savingStaff, setSavingStaff] = useState(false);

  // Change own password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  // Sync draft forms whenever modal opens or live store changes
  useEffect(() => {
    if (!isOpen) return;
    setDraftProducts(
      products.map((p) => ({
        id: p.id,
        name: p.name,
        weightLabel: p.weightLabel,
        priceEgp: String(p.priceEgp),
        originalPriceEgp: p.originalPriceEgp !== null ? String(p.originalPriceEgp) : '',
        priceNote: p.priceNote,
        description: p.description,
        available: p.available,
      }))
    );
    setDraftOfferEnabled(offer.enabled);
    setDraftOfferHeadline(offer.headline);
    setDraftOfferSubtext(offer.subtext);
    setDraftOfferEndsAt(toLocalDateTimeInput(offer.endsAt));
  }, [isOpen, products, offer]);

  // Body scroll lock & Escape key
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  // Fetch admin status when opening modal
  useEffect(() => {
    if (!isOpen) return;
    setAuthError('');
    setNotice(null);

    if (token && user) {
      if (user.role === 'manager') {
        void loadStaffAccounts(token);
      }
      return;
    }

    let cancelled = false;
    setStatusLoading(true);
    fetch('/api/admin/status', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: AdminStatusResponse) => {
        if (cancelled) return;
        setAdminStatus(data);
        if (data.defaultManagerName) setSetupName(data.defaultManagerName);
      })
      .catch(() => {
        if (!cancelled) {
          setAuthError('تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى.');
        }
      })
      .finally(() => {
        if (!cancelled) setStatusLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, token, user]);

  async function loadStaffAccounts(activeToken: string) {
    try {
      const res = await fetch('/api/admin/staff', {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.accounts)) setAccounts(data.accounts);
      setEnvPasscodeEnabled(Boolean(data.envPasscodeEnabled));
    } catch {
      // Ignore transient error
    }
  }

  function showNotice(type: 'success' | 'error', text: string) {
    setNotice({ type, text });
  }

  function handleAuthExpired(status: number, message?: string) {
    if (status === 401) {
      setToken(null);
      setUser(null);
      setAuthError(message || 'انتهت جلسة الدخول، يرجى تسجيل الدخول مرة أخرى.');
      return true;
    }
    return false;
  }

  async function handleSetupSubmit(event: FormEvent) {
    event.preventDefault();
    setAuthError('');
    if (!setupPassword.trim() || setupPassword.trim().length < 4) {
      setAuthError('كلمة المرور يجب أن تكون 4 أحرف أو أرقام على الأقل.');
      return;
    }
    if (setupPassword.trim() !== setupConfirm.trim()) {
      setAuthError('كلمتا المرور غير متطابقتين.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: setupName.trim() || 'مصطفى المدير',
          password: setupPassword.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'تعذر حفظ حساب المدير.');
        return;
      }
      setToken(data.token);
      setUser(data.user);
      setSetupPassword('');
      setSetupConfirm('');
      setAdminStatus((prev) => (prev ? { ...prev, needsSetup: false } : prev));
      if (data.store) onStoreUpdated(data.store);
      if (data.user?.role === 'manager') {
        void loadStaffAccounts(data.token);
      }
      showNotice('success', `تم إعداد حساب ${data.user.name} وحفظ كلمة المرور بنجاح.`);
    } catch {
      setAuthError('تعذر الاتصال بالخادم.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLoginSubmit(event: FormEvent) {
    event.preventDefault();
    setAuthError('');
    if (!loginPassword.trim()) {
      setAuthError('يرجى إدخال كلمة المرور.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: loginPassword.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'كلمة المرور غير صحيحة.');
        return;
      }
      setToken(data.token);
      setUser(data.user);
      setLoginPassword('');
      if (data.store) onStoreUpdated(data.store);
      if (data.user?.role === 'manager') {
        void loadStaffAccounts(data.token);
      }
      setNotice(null);
    } catch {
      setAuthError('تعذر الاتصال بالخادم.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    if (token) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setUser(null);
    setAccounts([]);
    setNotice(null);
    setActiveTab('products');
  }

  async function handleSaveProducts(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setNotice(null);

    const payload: ProductEditableFields[] = [];
    for (const row of draftProducts) {
      const priceNum = Number(row.priceEgp);
      if (!Number.isFinite(priceNum) || priceNum < 0) {
        showNotice('error', `يرجى إدخال سعر صحيح لـ ${row.name}.`);
        return;
      }
      let origNum: number | null = null;
      if (row.originalPriceEgp.trim() !== '') {
        const parsedOld = Number(row.originalPriceEgp);
        if (!Number.isFinite(parsedOld) || parsedOld < 0) {
          showNotice('error', `يرجى إدخال سعر سابق صحيح لـ ${row.name}.`);
          return;
        }
        origNum = parsedOld > 0 ? parsedOld : null;
      }
      payload.push({
        id: row.id,
        priceEgp: priceNum,
        originalPriceEgp: origNum,
        priceNote: row.priceNote.trim(),
        description: row.description.trim(),
        available: row.available,
      });
    }

    setSavingProducts(true);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ products: payload }),
      });
      const data = await res.json();
      if (handleAuthExpired(res.status, data.error)) return;
      if (!res.ok) {
        showNotice('error', data.error || 'تعذر حفظ التعديلات.');
        return;
      }
      onStoreUpdated(data.store);
      showNotice('success', 'تم حفظ الأسعار والتعديلات بشكل دائم على الخادم ولن تعود للقديمة.');
    } catch {
      showNotice('error', 'تعذر الاتصال بالخادم لحفظ الأسعار.');
    } finally {
      setSavingProducts(false);
    }
  }

  async function handleResetProducts() {
    if (!token) return;
    setSavingProducts(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/products/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (handleAuthExpired(res.status, data.error)) return;
      if (!res.ok) {
        showNotice('error', data.error || 'تعذر استعادة الأسعار.');
        return;
      }
      onStoreUpdated(data.store);
      showNotice('success', 'تمت استعادة الأسعار الافتراضية وحفظها بنجاح.');
    } catch {
      showNotice('error', 'تعذر الاتصال بالخادم.');
    } finally {
      setSavingProducts(false);
    }
  }

  function applyOfferPreset(days: number) {
    const nextIso = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    setDraftOfferEndsAt(toLocalDateTimeInput(nextIso));
    setDraftOfferEnabled(true);
  }

  async function handleSaveOffer(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setNotice(null);

    const parsedDate = new Date(draftOfferEndsAt);
    if (!draftOfferEndsAt || Number.isNaN(parsedDate.getTime())) {
      showNotice('error', 'يرجى تحديد تاريخ ووقت صحيحين لانتهاء العرض.');
      return;
    }

    setSavingOffer(true);
    try {
      const res = await fetch('/api/admin/offer', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          enabled: draftOfferEnabled,
          headline: draftOfferHeadline.trim(),
          subtext: draftOfferSubtext.trim(),
          endsAt: parsedDate.toISOString(),
        }),
      });
      const data = await res.json();
      if (handleAuthExpired(res.status, data.error)) return;
      if (!res.ok) {
        showNotice('error', data.error || 'تعذر حفظ إعدادات العرض.');
        return;
      }
      onStoreUpdated(data.store);
      showNotice('success', 'تم حفظ إعدادات العرض والتايمر بشكل دائم بنجاح.');
    } catch {
      showNotice('error', 'تعذر الاتصال بالخادم.');
    } finally {
      setSavingOffer(false);
    }
  }

  async function handleAddStaff(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setNotice(null);

    if (!newStaffName.trim()) {
      showNotice('error', 'يرجى إدخال اسم الحساب.');
      return;
    }
    if (newStaffPassword.trim().length < 4) {
      showNotice('error', 'كلمة المرور يجب أن تكون 4 أحرف أو أرقام على الأقل.');
      return;
    }

    setSavingStaff(true);
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newStaffName.trim(),
          password: newStaffPassword.trim(),
          role: newStaffRole,
        }),
      });
      const data = await res.json();
      if (handleAuthExpired(res.status, data.error)) return;
      if (!res.ok) {
        showNotice('error', data.error || 'تعذر إضافة الحساب.');
        return;
      }
      setAccounts(data.accounts);
      setNewStaffName('');
      setNewStaffPassword('');
      setNewStaffRole('worker');
      showNotice('success', `تم إضافة الحساب «${data.account.name}» بنجاح.`);
    } catch {
      showNotice('error', 'تعذر الاتصال بالخادم.');
    } finally {
      setSavingStaff(false);
    }
  }

  async function handleDeleteStaff(id: string) {
    if (!token) return;
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/staff/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (handleAuthExpired(res.status, data.error)) return;
      if (!res.ok) {
        showNotice('error', data.error || 'تعذر حذف الحساب.');
        return;
      }
      setAccounts(data.accounts);
      showNotice('success', 'تم حذف الحساب بنجاح.');
    } catch {
      showNotice('error', 'تعذر الاتصال بالخادم.');
    }
  }

  async function handleChangePassword(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setNotice(null);

    if (newPassword.trim().length < 4) {
      showNotice('error', 'كلمة المرور الجديدة يجب أن تكون 4 أحرف أو أرقام على الأقل.');
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: currentPassword.trim(),
          newPassword: newPassword.trim(),
        }),
      });
      const data = await res.json();
      if (handleAuthExpired(res.status, data.error)) return;
      if (!res.ok) {
        showNotice('error', data.error || 'تعذر تغيير كلمة المرور.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      showNotice('success', 'تم تحديث كلمة المرور وحفظها بشكل دائم.');
    } catch {
      showNotice('error', 'تعذر الاتصال بالخادم.');
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1E241E]/55 backdrop-blur-[2px]"
          />

          {/* Modal Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-[#FAF8F5] rounded-2xl border border-[#D6C7B2] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[#1E3521] text-[#FAF8F5]">
              <div className="flex items-center gap-2.5 min-w-0">
                <Lock className="w-5 h-5 text-[#D6C7B2] shrink-0" />
                <div className="min-w-0">
                  <h2
                    id="admin-modal-title"
                    className="font-display text-lg font-bold truncate"
                  >
                    {user ? 'لوحة تحكم العمال والإدارة' : 'بوابة العمال'}
                  </h2>
                  {user && (
                    <p className="text-xs text-[#D6C7B2] truncate">
                      {user.name} · {user.role === 'manager' ? 'صلاحية مدير' : 'صلاحية عامل'}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {user && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/20 text-xs font-bold text-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>خروج</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق لوحة العمال"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[#FAF8F5]/15 text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {!user ? (
                <div className="max-w-md mx-auto py-4 space-y-5">
                  {statusLoading ? (
                    <p className="text-center text-sm text-[#4C564C] py-8">
                      جاري التحقق من إعدادات البوابة...
                    </p>
                  ) : adminStatus?.needsSetup ? (
                    <form onSubmit={handleSetupSubmit} className="space-y-4">
                      <div className="text-right space-y-1.5">
                        <h3 className="font-display text-xl font-bold text-[#1E241E]">
                          إعداد حساب المدير لأول مرة
                        </h3>
                        <p className="text-sm text-[#4C564C] leading-relaxed">
                          أدخل كلمة المرور الخاصة بالمدير لحفظها بشكل مشفّر وآمن على الخادم،
                          ويمكنك استخدامها بعدها في كل مرة للتحكم بالأسعار والعرض.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="setup-name"
                          className="block text-sm font-semibold text-[#1E241E]"
                        >
                          اسم المدير
                        </label>
                        <input
                          id="setup-name"
                          type="text"
                          value={setupName}
                          onChange={(e) => setSetupName(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35 focus:border-[#2F5233]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="setup-password"
                          className="block text-sm font-semibold text-[#1E241E]"
                        >
                          كلمة المرور
                        </label>
                        <div className="relative">
                          <input
                            id="setup-password"
                            type={showPassword ? 'text' : 'password'}
                            dir="ltr"
                            value={setupPassword}
                            onChange={(e) => setSetupPassword(e.target.value)}
                            placeholder="أدخل كلمة مرور المدير"
                            className="w-full h-11 pl-11 pr-3.5 rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-right text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35 focus:border-[#2F5233]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4C564C] hover:text-[#2F5233] cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="setup-confirm"
                          className="block text-sm font-semibold text-[#1E241E]"
                        >
                          تأكيد كلمة المرور
                        </label>
                        <input
                          id="setup-confirm"
                          type={showPassword ? 'text' : 'password'}
                          dir="ltr"
                          value={setupConfirm}
                          onChange={(e) => setSetupConfirm(e.target.value)}
                          placeholder="أعد إدخال كلمة المرور"
                          className="w-full h-11 px-3.5 rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-right text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35 focus:border-[#2F5233]"
                        />
                      </div>

                      {authError && (
                        <p role="alert" className="text-sm font-semibold text-red-700">
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full h-12 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {authSubmitting ? 'جاري الحفظ...' : 'حفظ حساب المدير والدخول'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <div className="text-right space-y-1.5">
                        <h3 className="font-display text-xl font-bold text-[#1E241E]">
                          دخول العمال والإدارة
                        </h3>
                        <p className="text-sm text-[#4C564C]">
                          أدخل كلمة المرور للتحكم في الأسعار، الخصومات، ومدة العرض.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="login-password"
                          className="block text-sm font-semibold text-[#1E241E]"
                        >
                          كلمة المرور
                        </label>
                        <div className="relative">
                          <input
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            dir="ltr"
                            autoFocus
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="أدخل كلمة المرور"
                            className="w-full h-11 pl-11 pr-3.5 rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-right text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35 focus:border-[#2F5233]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4C564C] hover:text-[#2F5233] cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {authError && (
                        <p role="alert" className="text-sm font-semibold text-red-700">
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full h-12 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {authSubmitting ? 'جاري التحقق...' : 'دخول إلى لوحة التحكم'}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Tabs */}
                  <div className="flex flex-wrap items-center gap-2 border-b border-[#D6C7B2]/70 pb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('products');
                        setNotice(null);
                      }}
                      className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                        activeTab === 'products'
                          ? 'bg-[#2F5233] text-[#FAF8F5]'
                          : 'bg-[#F3EFE8] text-[#1E241E] hover:bg-[#E7DFD2]'
                      }`}
                    >
                      <Tag className="w-4 h-4" />
                      <span>الأسعار والمنتجات</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('offer');
                        setNotice(null);
                      }}
                      className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                        activeTab === 'offer'
                          ? 'bg-[#2F5233] text-[#FAF8F5]'
                          : 'bg-[#F3EFE8] text-[#1E241E] hover:bg-[#E7DFD2]'
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      <span>العرض والتايمر</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('accounts');
                        setNotice(null);
                        if (user.role === 'manager' && token) void loadStaffAccounts(token);
                      }}
                      className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                        activeTab === 'accounts'
                          ? 'bg-[#2F5233] text-[#FAF8F5]'
                          : 'bg-[#F3EFE8] text-[#1E241E] hover:bg-[#E7DFD2]'
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span>الحسابات وكلمة المرور</span>
                    </button>
                  </div>

                  {/* Status Notice */}
                  {notice && (
                    <div
                      role="status"
                      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium border ${
                        notice.type === 'success'
                          ? 'bg-[#EBF0EA] border-[#2F5233]/25 text-[#1E3521]'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      {notice.type === 'success' ? (
                        <CheckCircle2 className="w-5 h-5 text-[#2F5233] shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                      )}
                      <span>{notice.text}</span>
                    </div>
                  )}

                  {/* TAB 1: Products & Prices */}
                  {activeTab === 'products' && (
                    <form onSubmit={handleSaveProducts} className="space-y-4">
                      <div className="space-y-4">
                        {draftProducts.map((item, idx) => {
                          const priceNum = Number(item.priceEgp);
                          const oldNum =
                            item.originalPriceEgp.trim() !== ''
                              ? Number(item.originalPriceEgp)
                              : null;
                          const discount =
                            Number.isFinite(priceNum) &&
                            oldNum !== null &&
                            Number.isFinite(oldNum)
                              ? getDiscountPercent(priceNum, oldNum)
                              : null;

                          const updateField = <K extends keyof typeof item>(
                            key: K,
                            value: (typeof item)[K]
                          ) => {
                            setDraftProducts((prev) =>
                              prev.map((entry, i) =>
                                i === idx ? { ...entry, [key]: value } : entry
                              )
                            );
                          };

                          return (
                            <div
                              key={item.id}
                              className="rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] p-4 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#D6C7B2]/50">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-display text-base font-bold text-[#1E241E]">
                                    {item.name}
                                  </h3>
                                  <span className="text-xs font-medium text-[#4C564C]">
                                    ({item.weightLabel})
                                  </span>
                                  {discount !== null && (
                                    <span className="text-xs font-bold text-[#2F5233] bg-[#EBF0EA] px-2 py-0.5 rounded-md tabular-nums">
                                      خصم {discount}%
                                    </span>
                                  )}
                                </div>

                                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E241E] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={item.available}
                                    onChange={(e) =>
                                      updateField('available', e.target.checked)
                                    }
                                    className="w-4 h-4 accent-[#2F5233]"
                                  />
                                  <span>{item.available ? 'متوفر للطلب' : 'غير متوفر حاليًا'}</span>
                                </label>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-1">
                                  <label className="block text-xs font-semibold text-[#4C564C]">
                                    السعر الحالي (جنيه)
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={item.priceEgp}
                                    onChange={(e) => updateField('priceEgp', e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-[#D6C7B2] text-sm font-bold text-[#2F5233] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="block text-xs font-semibold text-[#4C564C]">
                                    السعر السابق (بدلًا من) — اختياري
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={item.originalPriceEgp}
                                    onChange={(e) =>
                                      updateField('originalPriceEgp', e.target.value)
                                    }
                                    placeholder="اتركه فارغًا بدون خصم"
                                    className="w-full h-10 px-3 rounded-lg border border-[#D6C7B2] text-sm text-[#1E241E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="block text-xs font-semibold text-[#4C564C]">
                                    ملاحظة تحت السعر
                                  </label>
                                  <input
                                    type="text"
                                    value={item.priceNote}
                                    onChange={(e) => updateField('priceNote', e.target.value)}
                                    className="w-full h-10 px-3 rounded-lg border border-[#D6C7B2] text-sm text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                                  />
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="block text-xs font-semibold text-[#4C564C]">
                                  وصف المنتج
                                </label>
                                <textarea
                                  rows={2}
                                  value={item.description}
                                  onChange={(e) => updateField('description', e.target.value)}
                                  className="w-full p-2.5 rounded-lg border border-[#D6C7B2] text-sm text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35 resize-none"
                                />
                              </div>

                              <p className="text-xs text-[#4C564C] tabular-nums">
                                معاينة:{' '}
                                <strong className="text-[#2F5233]">
                                  {Number.isFinite(priceNum) ? formatEgp(priceNum) : '—'}
                                </strong>
                                {oldNum !== null && oldNum > priceNum && (
                                  <span className="mr-2 line-through text-[#7A837A]">
                                    {formatEgp(oldNum)}
                                  </span>
                                )}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={savingProducts}
                          className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          <span>{savingProducts ? 'جاري الحفظ...' : 'حفظ جميع الأسعار'}</span>
                        </button>

                        {user.role === 'manager' && (
                          <button
                            type="button"
                            onClick={handleResetProducts}
                            disabled={savingProducts}
                            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-[#D6C7B2] bg-[#FAF8F5] text-xs font-semibold text-[#4C564C] hover:text-[#1E241E] hover:bg-[#F3EFE8] cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>استعادة الأسعار الافتراضية</span>
                          </button>
                        )}
                      </div>
                    </form>
                  )}

                  {/* TAB 2: Offer & Timer */}
                  {activeTab === 'offer' && (
                    <form onSubmit={handleSaveOffer} className="space-y-4">
                      <div className="rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] p-4 space-y-4">
                        <label className="inline-flex items-center gap-2.5 text-sm font-bold text-[#1E241E] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draftOfferEnabled}
                            onChange={(e) => setDraftOfferEnabled(e.target.checked)}
                            className="w-4 h-4 accent-[#2F5233]"
                          />
                          <span>إظهار شريط العرض والتايمر للعملاء</span>
                        </label>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-[#4C564C]">
                            عنوان العرض الرئيسي
                          </label>
                          <input
                            type="text"
                            value={draftOfferHeadline}
                            onChange={(e) => setDraftOfferHeadline(e.target.value)}
                            className="w-full h-11 px-3.5 rounded-lg border border-[#D6C7B2] text-sm text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-[#4C564C]">
                            النص التوضيحي أسفل العنوان
                          </label>
                          <input
                            type="text"
                            value={draftOfferSubtext}
                            onChange={(e) => setDraftOfferSubtext(e.target.value)}
                            className="w-full h-11 px-3.5 rounded-lg border border-[#D6C7B2] text-sm text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-[#4C564C]">
                            تاريخ ووقت انتهاء العرض
                          </label>
                          <input
                            type="datetime-local"
                            dir="ltr"
                            value={draftOfferEndsAt}
                            onChange={(e) => setDraftOfferEndsAt(e.target.value)}
                            className="w-full h-11 px-3.5 rounded-lg border border-[#D6C7B2] text-sm text-right text-[#1E241E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                          />
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => applyOfferPreset(7)}
                              className="h-9 px-3 rounded-lg bg-[#F3EFE8] hover:bg-[#E7DFD2] text-xs font-bold text-[#2F5233] cursor-pointer"
                            >
                              تجديد أسبوع (7 أيام)
                            </button>
                            <button
                              type="button"
                              onClick={() => applyOfferPreset(3)}
                              className="h-9 px-3 rounded-lg bg-[#F3EFE8] hover:bg-[#E7DFD2] text-xs font-bold text-[#2F5233] cursor-pointer"
                            >
                              ضبط 3 أيام
                            </button>
                            <button
                              type="button"
                              onClick={() => applyOfferPreset(1)}
                              className="h-9 px-3 rounded-lg bg-[#F3EFE8] hover:bg-[#E7DFD2] text-xs font-bold text-[#2F5233] cursor-pointer"
                            >
                              ضبط 24 ساعة
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={savingOffer}
                        className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>{savingOffer ? 'جاري الحفظ...' : 'حفظ إعدادات العرض والتايمر'}</span>
                      </button>
                    </form>
                  )}

                  {/* TAB 3: Accounts & Password */}
                  {activeTab === 'accounts' && (
                    <div className="space-y-5">
                      {!user.isEnvAccount && (
                        <form
                          onSubmit={handleChangePassword}
                          className="rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] p-4 space-y-3"
                        >
                          <div className="flex items-center gap-2">
                            <KeyRound className="w-4 h-4 text-[#2F5233]" />
                            <h3 className="font-display text-base font-bold text-[#1E241E]">
                              تغيير كلمة المرور الخاصة بك ({user.name})
                            </h3>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="password"
                              dir="ltr"
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="كلمة المرور الحالية"
                              className="h-10 px-3 rounded-lg border border-[#D6C7B2] text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                            />
                            <input
                              type="password"
                              dir="ltr"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="كلمة المرور الجديدة"
                              className="h-10 px-3 rounded-lg border border-[#D6C7B2] text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={changingPassword}
                            className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-xs font-bold hover:bg-[#244127] disabled:opacity-60 cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>{changingPassword ? 'جاري التحديث...' : 'تحديث كلمة المرور'}</span>
                          </button>
                        </form>
                      )}

                      {user.role === 'manager' && (
                        <>
                          <div className="rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] p-4 space-y-3">
                            <h3 className="font-display text-base font-bold text-[#1E241E]">
                              الحسابات المسجلة
                            </h3>

                            {envPasscodeEnabled && (
                              <div className="flex items-center justify-between py-2 border-b border-[#D6C7B2]/50 text-sm">
                                <div>
                                  <span className="font-bold text-[#1E241E]">مصطفى المدير</span>
                                  <span className="text-xs text-[#2F5233] mr-2">
                                    (مدير أساسي من إعدادات الأسرار)
                                  </span>
                                </div>
                              </div>
                            )}

                            {accounts.length === 0 ? (
                              <p className="text-xs text-[#4C564C]">
                                لا توجد حسابات إضافية محفوظة بعد.
                              </p>
                            ) : (
                              <div className="divide-y divide-[#D6C7B2]/50">
                                {accounts.map((acc) => (
                                  <div
                                    key={acc.id}
                                    className="flex items-center justify-between py-2.5 gap-2"
                                  >
                                    <div>
                                      <p className="text-sm font-bold text-[#1E241E]">
                                        {acc.name}
                                      </p>
                                      <p className="text-xs text-[#4C564C]">
                                        {acc.role === 'manager' ? 'مدير' : 'عامل'}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteStaff(acc.id)}
                                      aria-label={`حذف حساب ${acc.name}`}
                                      className="p-2 rounded-lg text-[#4C564C] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <form
                            onSubmit={handleAddStaff}
                            className="rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] p-4 space-y-3"
                          >
                            <div className="flex items-center gap-2">
                              <Plus className="w-4 h-4 text-[#2F5233]" />
                              <h3 className="font-display text-base font-bold text-[#1E241E]">
                                إضافة حساب جديد (مدير أو عامل)
                              </h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <input
                                type="text"
                                value={newStaffName}
                                onChange={(e) => setNewStaffName(e.target.value)}
                                placeholder="الاسم (مثال: أحمد)"
                                className="h-10 px-3 rounded-lg border border-[#D6C7B2] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                              />
                              <input
                                type="password"
                                dir="ltr"
                                value={newStaffPassword}
                                onChange={(e) => setNewStaffPassword(e.target.value)}
                                placeholder="كلمة المرور"
                                className="h-10 px-3 rounded-lg border border-[#D6C7B2] text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                              />
                              <select
                                value={newStaffRole}
                                onChange={(e) => setNewStaffRole(e.target.value as StaffRole)}
                                className="h-10 px-3 rounded-lg border border-[#D6C7B2] text-sm bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35"
                              >
                                <option value="worker">عامل (تعديل الأسعار والعرض)</option>
                                <option value="manager">مدير (صلاحيات كاملة)</option>
                              </select>
                            </div>

                            <button
                              type="submit"
                              disabled={savingStaff}
                              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-xs font-bold hover:bg-[#244127] disabled:opacity-60 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>{savingStaff ? 'جاري الإضافة...' : 'إضافة وحفظ الحساب'}</span>
                            </button>
                          </form>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
