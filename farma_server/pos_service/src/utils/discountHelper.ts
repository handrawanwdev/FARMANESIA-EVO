// discountHelper.ts
import { IPromotionBundleProduct } from "../resources/promotion/promotion.interface";

export function calculatePercentageDiscount(amount: number, discountValue: number, maxDiscount: number) {
  const discount = amount * (discountValue / 100);
  return Math.min(discount, maxDiscount);
}

export function calculateNominalDiscount(discountValue: number, maxDiscount: number) {
  return Math.min(discountValue, maxDiscount);
}

// Buy X Get Y
export function calculateBuyXGetY(itemsQty: number, buyX: number, freeY: number, pricePerItem: number) {
  const freeItems = Math.floor(itemsQty / buyX) * freeY;
  return freeItems * pricePerItem;
}

// Bundle Products
export function calculateBundleDiscount(bundleProducts: IPromotionBundleProduct[], cartItems: { product_id: string, quantity: number, price: number }[]) {
  let discount = 0;

  for (const bundle of bundleProducts) {
    const cartItem = cartItems.find(item => item.product_id === bundle.product_id);
    if (!cartItem) continue;

    const qty = Math.min(Math.max(cartItem.quantity, bundle.min_quantity), bundle.max_quantity);

    if (bundle.bundle_discount_type === "percentage") {
      discount += qty * cartItem.price * (bundle.bundle_discount_value / 100);
    } else {
      discount += qty * bundle.bundle_discount_value;
    }
  }

  return discount;
}
