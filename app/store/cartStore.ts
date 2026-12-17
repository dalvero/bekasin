// store/cartStore.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string | null;
  quantity: number;
  maxStock?: number;
  slug?: string;
  selectedForCheckout?: boolean;
  storeId?: string;
  storeName?: string;
  storeImage?: string;
  sellerCity?: string;
  sellerProvince?: string;
}

interface CartState {
  items: CartItem[];
  itemCount: number;
  totalPrice: number;
  isHydrated: boolean;
  selectedItems: CartItem[];
  selectedItemCount: number;
  selectedTotalPrice: number;
  toggleItemSelected: (productId: string) => void;
  selectAllItems: (select: boolean) => void;
  addToCart: (product: {
    id: string;
    title: string;
    price: number;
    image: string | null;
    slug?: string;
    quantity?: number;
    maxStock?: number;
    storeId?: string;
    storeName?: string;
    storeImage?: string;
    sellerCity?: string;
    sellerProvince?: string;
  }) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCheckoutItems: () => CartItem[];
}

const calculateTotals = (
  items: CartItem[]
): { itemCount: number; totalPrice: number } => {
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  return { itemCount, totalPrice };
};

const calculateSelectedTotals = (
  items: CartItem[]
): {
  selectedItemCount: number;
  selectedTotalPrice: number;
  selectedItems: CartItem[];
} => {
  const selectedItems = items.filter(
    (item) => item.selectedForCheckout !== false
  );
  const selectedItemCount = selectedItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const selectedTotalPrice = selectedItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  return { selectedItemCount, selectedTotalPrice, selectedItems };
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      itemCount: 0,
      totalPrice: 0,
      isHydrated: false, // TAMBAH INI
      selectedItems: [],
      selectedItemCount: 0,
      selectedTotalPrice: 0,

      addToCart: (product) => {
        const currentItems = get().items;
        const addQty = product.quantity || 1;
        const existingItem = currentItems.find(
          (item) => item.id === product.id
        );
        let updatedItems;
        if (existingItem) {
          const maxStock = product.maxStock ?? existingItem.maxStock;
          const nextQty = existingItem.quantity + addQty;
          const clampedQty = maxStock ? Math.min(nextQty, maxStock) : nextQty;
          updatedItems = currentItems.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity: clampedQty,
                  maxStock,
                  sellerCity: product.sellerCity ?? item.sellerCity,
                  sellerProvince: product.sellerProvince ?? item.sellerProvince,
                  selectedForCheckout: item.selectedForCheckout !== false,
                }
              : item
          );
        } else {
          const clampedQty = product.maxStock
            ? Math.min(addQty, product.maxStock)
            : addQty;
          updatedItems = [
            ...currentItems,
            {
              ...product,
              quantity: clampedQty,
              image: product.image || null,
              selectedForCheckout: true,
            },
          ];
        }
        const totals = calculateTotals(updatedItems);
        const selectedTotals = calculateSelectedTotals(updatedItems);
        set({
          items: updatedItems,
          itemCount: totals.itemCount,
          totalPrice: totals.totalPrice,
          selectedItems: selectedTotals.selectedItems,
          selectedItemCount: selectedTotals.selectedItemCount,
          selectedTotalPrice: selectedTotals.selectedTotalPrice,
        });
      },

      removeFromCart: (productId) => {
        const updatedItems = get().items.filter(
          (item) => item.id !== productId
        );
        const totals = calculateTotals(updatedItems);
        const selectedTotals = calculateSelectedTotals(updatedItems);
        set({
          items: updatedItems,
          itemCount: totals.itemCount,
          totalPrice: totals.totalPrice,
          selectedItems: selectedTotals.selectedItems,
          selectedItemCount: selectedTotals.selectedItemCount,
          selectedTotalPrice: selectedTotals.selectedTotalPrice,
        });
      },

      updateQuantity: (productId, quantity) => {
        let updatedItems;
        if (quantity < 1) {
          updatedItems = get().items.filter((item) => item.id !== productId);
        } else {
          updatedItems = get().items.map((item) => {
            if (item.id !== productId) return item;
            const clamped = item.maxStock
              ? Math.min(quantity, item.maxStock)
              : quantity;
            return { ...item, quantity: clamped };
          });
        }
        const totals = calculateTotals(updatedItems);
        const selectedTotals = calculateSelectedTotals(updatedItems);
        set({
          items: updatedItems,
          itemCount: totals.itemCount,
          totalPrice: totals.totalPrice,
          selectedItems: selectedTotals.selectedItems,
          selectedItemCount: selectedTotals.selectedItemCount,
          selectedTotalPrice: selectedTotals.selectedTotalPrice,
        });
      },

      clearCart: () => {
        set({
          items: [],
          itemCount: 0,
          totalPrice: 0,
          selectedItems: [],
          selectedItemCount: 0,
          selectedTotalPrice: 0,
        });
      },

      toggleItemSelected: (productId) => {
        const updatedItems = get().items.map((item) =>
          item.id === productId
            ? {
                ...item,
                selectedForCheckout: !(item.selectedForCheckout !== false),
              }
            : item
        );
        const selectedTotals = calculateSelectedTotals(updatedItems);
        set({
          items: updatedItems,
          selectedItems: selectedTotals.selectedItems,
          selectedItemCount: selectedTotals.selectedItemCount,
          selectedTotalPrice: selectedTotals.selectedTotalPrice,
        });
      },

      selectAllItems: (select) => {
        const updatedItems = get().items.map((item) => ({
          ...item,
          selectedForCheckout: select,
        }));
        const selectedTotals = calculateSelectedTotals(updatedItems);
        set({
          items: updatedItems,
          selectedItems: selectedTotals.selectedItems,
          selectedItemCount: selectedTotals.selectedItemCount,
          selectedTotalPrice: selectedTotals.selectedTotalPrice,
        });
      },

      getCheckoutItems: () => {
        return get().items.filter((item) => item.selectedForCheckout !== false);
      },
    }),
    {
      name: "shopping-cart-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const { selectedItemCount, selectedTotalPrice, selectedItems } =
            calculateSelectedTotals(state.items);
          state.selectedItemCount = selectedItemCount;
          state.selectedTotalPrice = selectedTotalPrice;
          state.selectedItems = selectedItems;
          state.isHydrated = true; // TAMBAH INI
        }
      },
    }
  )
);
