import { toast } from "sonner";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { cartFields, storefront, type Cart } from "../lib/shopify";

interface ShopState {
  cart: Cart | null;
  busy: boolean;
  error: string;
  open: boolean;
  english: boolean;
  compare: string[];
  wishlist: string[];
  setOpen: (open: boolean) => void;
  setEnglish: (english: boolean) => void;
  clearError: () => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  toggleWish: (id: string) => void;
  add: (id: string, quantity?: number) => Promise<void>;
  change: (lineId: string, quantity: number) => Promise<void>;
  syncCart: () => Promise<void>;
}

export function toggleComparison(ids: string[], id: string): string[] {
  if (ids.includes(id)) {
    return ids.filter((v) => v !== id);
  }
  return ids.length < 4 ? [...ids, id] : ids;
}

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.min(99, Math.floor(value)));
}

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: null,
      busy: false,
      error: "",
      open: false,
      english: false,
      compare: [],
      wishlist: [],
      setOpen: (open) => set({ open }),
      setEnglish: (english) => set({ english }),
      clearError: () => set({ error: "" }),
      toggleCompare: (id) => {
        const current = get().compare;
        const en = get().english;
        if (!current.includes(id) && current.length >= 4) {
          toast.warning(
            en
              ? "You can compare up to 4 products at a time."
              : "حداکثر ۴ محصول به صورت همزمان قابل مقایسه است.",
          );
          return;
        }
        set({ compare: toggleComparison(current, id) });
        toast.success(
          current.includes(id)
            ? en
              ? "Removed from comparison."
              : "از لیست مقایسه حذف شد."
            : en
              ? "Added to comparison."
              : "به لیست مقایسه اضافه شد.",
        );
      },
      clearCompare: () => set({ compare: [] }),
      toggleWish: (id) => {
        const current = get().wishlist;
        const en = get().english;
        const exists = current.includes(id);
        set({
          wishlist: exists ? current.filter((v) => v !== id) : [...current, id],
        });
        toast.success(
          exists
            ? en
              ? "Removed from wishlist."
              : "از علاقه‌مندی‌ها حذف شد."
            : en
              ? "Saved to wishlist."
              : "به علاقه‌مندی‌ها اضافه شد.",
        );
      },
      add: async (id, quantity = 1) => {
        if (get().busy) return;
        const safeQty = clampQuantity(quantity);
        set({ busy: true, error: "" });
        try {
          const cart = get().cart;
          const operation = cart ? "cartLinesAdd" : "cartCreate";
          const args = cart ? "cartId: $cartId, lines: $lines" : "input: { lines: $lines }";
          const defs = cart
            ? "$cartId: ID!, $lines: [CartLineInput!]!"
            : "$lines: [CartLineInput!]!";
          const data = await storefront<
            Record<string, { cart: Cart | null; userErrors: { message: string }[] }>
          >(
            `mutation(${defs}) { ${operation}(${args}) { cart { ${cartFields} } userErrors { message } } }`,
            {
              ...(cart ? { cartId: cart.id } : {}),
              lines: [{ merchandiseId: id, quantity: safeQty }],
            },
          );
          const result = data[operation];
          if (result?.userErrors.length || !result?.cart) {
            throw new Error(result?.userErrors[0]?.message ?? "Unable to add this product.");
          }
          set({ cart: result.cart, open: true });
          toast.success(
            get().english ? "Added to your shopping cart." : "محصول به سبد خرید اضافه شد.",
          );
        } catch (e) {
          set({
            error: e instanceof Error ? e.message : "Please try again.",
          });
        } finally {
          set({ busy: false });
        }
      },
      change: async (lineId, quantity) => {
        const cart = get().cart;
        if (!cart || get().busy) return;
        set({ busy: true, error: "" });
        try {
          const removing = quantity < 1;
          const safeQty = removing ? 0 : clampQuantity(quantity);
          const op = removing ? "cartLinesRemove" : "cartLinesUpdate";
          const defs = removing ? "$lineIds: [ID!]!" : "$lines: [CartLineUpdateInput!]!";
          const args = removing ? "lineIds: $lineIds" : "lines: $lines";
          const data = await storefront<
            Record<string, { cart: Cart | null; userErrors: { message: string }[] }>
          >(
            `mutation($cartId: ID!, ${defs}) { ${op}(cartId: $cartId, ${args}) { cart { ${cartFields} } userErrors { message } } }`,
            {
              cartId: cart.id,
              ...(removing
                ? { lineIds: [lineId] }
                : { lines: [{ id: lineId, quantity: safeQty }] }),
            },
          );
          const result = data[op];
          if (result?.userErrors.length) {
            throw new Error(result.userErrors[0]?.message);
          }
          set({ cart: result?.cart ?? null });
        } catch (e) {
          set({
            error: e instanceof Error ? e.message : "Please try again.",
          });
        } finally {
          set({ busy: false });
        }
      },
      syncCart: async () => {
        const cart = get().cart;
        if (!cart || get().busy) return;
        try {
          const result = await storefront<{ cart: Cart | null }>(
            `query($id: ID!) { cart(id: $id) { ${cartFields} } }`,
            { id: cart.id },
          );
          set({ cart: result.cart });
        } catch {
          /* Preserve cart during temporary service outage. */
        }
      },
    }),
    {
      name: "novabeen-shopify",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ cart: state.cart }),
    },
  ),
);
