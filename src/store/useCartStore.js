import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      cartItems: [],
      currentShopId: null, // ร้านปัจจุบันที่สั่งอยู่

addToCart: (product, shopId) => {
        const { currentShopId, cartItems } = get();

        // 1. เช็คเรื่องข้ามร้าน (เหมือนเดิม)
        if (currentShopId && currentShopId !== shopId) {
          const confirmClear = window.confirm("เปลี่ยนร้าน? ตะกร้าเก่าจะถูกล้างนะ");
          if (!confirmClear) return;
          set({ cartItems: [], currentShopId: shopId });
        }

        set((state) => {
          const existingItem = state.cartItems.find(item => item.menu_id === product.menu_id);
          let newItems;
          
          if (existingItem) {
             // 🟢 กรณีมีของอยู่แล้ว: บวกจำนวนเพิ่ม (product.quantity อาจจะเป็น 1 หรือ -1 ก็ได้)
             // ถ้า product ที่ส่งมาไม่มี quantity ให้ถือว่าเป็น 1
             const qtyToAdd = product.quantity || 1; 
             
             // ถ้าเป็นปุ่มกดในหน้า Cart ผมจะส่ง product เข้ามาแบบที่มี quantity เป็นตัวเลขเดิม
             // งั้นเอา Logic ง่ายๆ: "ถ้าเรียกฟังก์ชันนี้ คือ +1 เสมอ ยกเว้นจะส่ง flag มา"
             // ... เอาแบบง่ายที่สุดสำหรับคุณตอนนี้คือ:
             
             newItems = state.cartItems.map(item =>
              item.menu_id === product.menu_id 
                ? { ...item, quantity: item.quantity + 1 } // บวกเพิ่มทีละ 1 เสมอ
                : item
            );
          } else {
            // 🟢 กรณีสินค้าใหม่
            newItems = [...state.cartItems, { ...product, quantity: 1 }];
          }
          return { cartItems: newItems, currentShopId: shopId };
        });
      },
      
      // ✅ เพิ่มฟังก์ชันนี้เข้าไปใน Store เพื่อใช้ปุ่มลบ (-)
      decreaseQuantity: (menuId) => {
         set((state) => {
            const newItems = state.cartItems.map(item => 
               item.menu_id === menuId ? { ...item, quantity: item.quantity - 1 } : item
            ).filter(item => item.quantity > 0); // ถ้าเหลือ 0 ให้ลบออกเลย

            return { 
               cartItems: newItems,
               currentShopId: newItems.length === 0 ? null : state.currentShopId 
            };
         });
      },
      removeFromCart: (menuId) => {
        set((state) => ({
          cartItems: state.cartItems.filter(item => item.menu_id !== menuId),
          // ถ้าลบจนหมด ให้ reset ร้านด้วย
          currentShopId: state.cartItems.length <= 1 ? null : state.currentShopId
        }));
      },

      clearCart: () => set({ cartItems: [], currentShopId: null }),

      getTotalPrice: () => {
        return get().cartItems.reduce((total, item) => total + (Number(item.price) * item.quantity), 0);
      },
      
      getTotalItems: () => {
        return get().cartItems.reduce((total, item) => total + item.quantity, 0);
      }
    }),
    {
      name: 'food-cart-storage',
    }
  )
);

export default useCartStore;