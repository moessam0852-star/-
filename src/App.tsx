import { useEffect, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { Check, ShoppingBag } from 'lucide-react';
import type {
  CartItem,
  OfferConfig,
  Product,
  ProductId,
  StorePublicResponse,
} from './types';
import {
  DEFAULT_PRODUCTS,
  VALID_PRODUCT_IDS,
  createFallbackOffer,
  formatBoxCount,
  mergeServerProducts,
} from './data/products';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OfferCountdownBanner } from './components/OfferCountdownBanner';
import { QualitySection } from './components/QualitySection';
import { ProductsSection } from './components/ProductsSection';
import { CartDrawer } from './components/CartDrawer';
import { ContactFooter } from './components/ContactFooter';
import { AdminModal } from './components/AdminModal';
import { SugarcaneDivider } from './components/SugarcaneDecor';

const CART_STORAGE_KEY = 'best_sugarcane_cart_v1';
const STORE_CACHE_KEY = 'best_sugarcane_store_cache_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CartItem =>
          item &&
          typeof item.productId === 'string' &&
          VALID_PRODUCT_IDS.has(item.productId as ProductId) &&
          typeof item.quantity === 'number' &&
          Number.isFinite(item.quantity) &&
          item.quantity > 0
      )
      .map((item) => ({
        productId: item.productId,
        quantity: Math.min(99, Math.floor(item.quantity)),
      }));
  } catch {
    return [];
  }
}

function loadCachedStore(): { products: Product[]; offer: OfferConfig } {
  try {
    const raw = window.localStorage.getItem(STORE_CACHE_KEY);
    if (!raw) {
      return { products: DEFAULT_PRODUCTS, offer: createFallbackOffer() };
    }
    const parsed = JSON.parse(raw) as Partial<StorePublicResponse>;
    return {
      products: mergeServerProducts(parsed.products),
      offer:
        parsed.offer && typeof parsed.offer.endsAt === 'string'
          ? parsed.offer
          : createFallbackOffer(),
    };
  } catch {
    return { products: DEFAULT_PRODUCTS, offer: createFallbackOffer() };
  }
}

export default function App() {
  const [initialStore] = useState(loadCachedStore);
  const [products, setProducts] = useState<Product[]>(initialStore.products);
  const [offer, setOffer] = useState<OfferConfig>(initialStore.offer);

  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const applyServerStore = (data: StorePublicResponse) => {
    const nextProducts = mergeServerProducts(data.products);
    const nextOffer =
      data.offer && typeof data.offer.endsAt === 'string'
        ? data.offer
        : createFallbackOffer();

    setProducts(nextProducts);
    setOffer(nextOffer);

    try {
      window.localStorage.setItem(STORE_CACHE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  };

  // Always hydrate authoritative persisted prices & offer timer from the server
  useEffect(() => {
    let cancelled = false;
    fetch('/api/store', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: StorePublicResponse | null) => {
        if (cancelled || !data) return;
        applyServerStore(data);
      })
      .catch(() => {
        // Keep cached store on transient network failure
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: Product, quantity: number) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { productId: product.id, quantity: Math.min(99, quantity) }];
    });
    setToastMessage(`تمت إضافة ${formatBoxCount(quantity)} من ${product.name}`);
  };

  const handleUpdateQuantity = (productId: ProductId, nextQty: number) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(99, nextQty) }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: ProductId) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1E241E]">
        <Header
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenAdmin={() => setIsAdminOpen(true)}
        />

        <main className="flex-1">
          <HeroSection />
          <OfferCountdownBanner offer={offer} />
          <QualitySection />
          <SugarcaneDivider className="mx-auto max-w-5xl px-6" />
          <ProductsSection
            products={products}
            offer={offer}
            onAddToCart={handleAddToCart}
          />
        </main>

        <ContactFooter />

        <CartDrawer
          isOpen={isCartOpen}
          items={cartItems}
          products={products}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
        />

        <AdminModal
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          products={products}
          offer={offer}
          onStoreUpdated={applyServerStore}
        />

        {/* Responsive Non-Blocking Add-to-Cart Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 flex items-center justify-between gap-3 rounded-xl bg-[#1E3521] text-[#FAF8F5] px-4 py-3 shadow-lg border border-[#D6C7B2]/30"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#FAF8F5]/15 shrink-0">
                  <Check className="w-4 h-4" />
                </span>
                <span className="text-sm font-medium truncate">{toastMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setToastMessage(null);
                  setIsCartOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D6C7B2] hover:text-[#FAF8F5] whitespace-nowrap shrink-0 cursor-pointer underline underline-offset-4"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>عرض السلة</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
