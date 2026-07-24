"use client";

import { useCart } from "../contexts/CartContext";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Crown,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { getImageUrl } from "../common/http";
import Layout from "../components/Layouts";

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } =
    useCart();

  // Safe price conversion function
  const getSafePrice = (price: any): number => {
    const numPrice = Number(price);
    return isNaN(numPrice) ? 0 : numPrice;
  };

  // Safe price formatter
  const formatPrice = (price: any): string => {
    return Math.round(getSafePrice(price)).toLocaleString();
  };

  // ==================== 1. EMPTY CART SALON VIEW ====================
  if (cartItems.length === 0) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center bg-[#FAF8F5] py-20 px-4 font-sans antialiased selection:bg-[#C5A059] selection:text-white">
          <div className="max-w-md w-full bg-white/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/40 shadow-xl p-8 sm:p-10 text-center space-y-6 relative overflow-hidden">
            {/* Ambient Background Light */}
            <div className="absolute -top-20 -left-20 w-60 h-60 bg-[#D4AF37]/10 rounded-full blur-[90px] pointer-events-none" />

            <div className="w-20 h-20 mx-auto rounded-full bg-[#FAF8F5] border border-[#C5A059]/40 flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-9 h-9 text-[#8C6D2B]" />
            </div>

            <div>
              <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#8C6D2B] block mb-1">
                Atelier Acquisition Bag
              </span>
              <h2 className="text-3xl font-serif text-[#1C1A17]">
                Your Bag is Empty
              </h2>
              <p className="text-xs text-[#5A554C] font-light leading-relaxed mt-2">
                Discover our curated masterwork artifacts and add your chosen selections to begin acquisition.
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-3 w-full py-4 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 group"
            >
              <span>Explore Masterpiece Catalog</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:text-white group-hover:translate-x-1 transition-all" />
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  // ==================== 2. POPULATED CART SALON VIEW ====================
  return (
    <Layout>
      <div className="min-h-screen bg-[#FAF8F5] text-[#1C1A17] font-sans antialiased selection:bg-[#C5A059] selection:text-white pb-24">

        {/* Header */}
        <header className="relative bg-gradient-to-b from-[#F7F3EC] via-[#FAF8F5] to-[#FAF8F5] border-b border-[#E8E2D5] py-12 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-[#D4AF37]/30 shadow-sm backdrop-blur-md mb-3">
              <Crown className="w-3.5 h-3.5 text-[#C5A059]" />
              <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#8C6D2B]">
                Maison Reservation Bag
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-serif text-[#111111] tracking-tight mb-2">
              The Acquisition Bag
            </h1>
            <p className="text-xs sm:text-sm text-[#5A554C] font-light max-w-md mx-auto">
              Review your reserved artifacts prior to white-glove order dispatch.
            </p>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">

            {/* CART ITEMS LIST */}
            <div className="lg:col-span-2 space-y-6">

              <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-sm overflow-hidden">
                {cartItems.map((item) => {
                  const itemPrice = getSafePrice(item.product.base_price);
                  const itemTotal = itemPrice * item.quantity;

                  return (
                    <div
                      key={item.product.id}
                      className="p-6 border-b border-[#E8E2D5] last:border-b-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 hover:bg-[#FFFDF9] transition-colors"
                    >
                      {/* Product Thumbnail & Details */}
                      <div className="flex items-center gap-5 flex-1">
                        <div className="w-20 h-24 relative overflow-hidden bg-[#EFECE6] rounded-xl border border-[#E8E2D5] flex-shrink-0">
                          <img
                            src={
                              item.product.images && item.product.images.length > 0
                                ? getImageUrl(item.product.images[0].image_url)
                                : "/placeholder-image.jpg"
                            }
                            alt={item.product.name}
                            className="w-full h-full object-cover object-center"
                          />
                        </div>

                        <div>
                          <h3 className="font-serif font-semibold text-base text-[#1C1A17] mb-1">
                            {item.product.name}
                          </h3>
                          <p className="text-xs font-mono text-[#8C6D2B] font-medium">
                            ৳{formatPrice(item.product.base_price)}
                          </p>
                        </div>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-3 bg-[#FAF8F5] p-1.5 rounded-xl border border-[#E8E2D5]">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-lg bg-white border border-[#E8E2D5] text-[#1C1A17] hover:border-[#C5A059] flex items-center justify-center transition-all shadow-sm"
                          title="Reduce Quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>

                        <span className="w-8 text-center font-mono font-bold text-xs text-[#1C1A17]">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-lg bg-white border border-[#E8E2D5] text-[#1C1A17] hover:border-[#C5A059] flex items-center justify-center transition-all shadow-sm"
                          title="Increase Quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Item Total Price & Remove Trigger */}
                      <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0">
                        <span className="font-serif font-bold text-lg text-[#1C1A17]">
                          ৳{Math.round(itemTotal).toLocaleString()}
                        </span>

                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="inline-flex items-center gap-1 text-xs text-[#8C6D2B] hover:text-[#1C1A17] transition-colors mt-1"
                          title="Remove Product"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span className="text-[10px] uppercase font-bold tracking-wider">
                            Remove
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Clear Bag Trigger */}
              <div className="flex items-center justify-between">
                <button
                  onClick={clearCart}
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8C6D2B] hover:text-[#1C1A17] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Entire Bag</span>
                </button>

                <Link
                  href="/shop"
                  className="text-xs font-bold uppercase tracking-wider text-[#1C1A17] hover:text-[#C5A059] transition-colors"
                >
                  ← Continue Exploring
                </Link>
              </div>

            </div>

            {/* ORDER ACQUISITION SUMMARY */}
            <aside className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5] p-6 sm:p-8 shadow-sm space-y-6">

              <div className="pb-4 border-b border-[#E8E2D5]">
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">
                  Valuation
                </span>
                <h2 className="text-2xl font-serif text-[#1C1A17]">
                  Acquisition Summary
                </h2>
              </div>

              {/* Line Items */}
              <div className="space-y-3 text-xs font-medium">
                <div className="flex justify-between text-[#5A554C]">
                  <span>Subtotal Value</span>
                  <span className="font-mono text-[#1C1A17] font-bold">
                    ৳{Math.round(getCartTotal()).toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[#5A554C]">
                  <span>White-Glove Shipping</span>
                  <span className="text-[#8C6D2B] font-bold uppercase text-[10px] tracking-wider bg-[#FAF8F5] px-2 py-0.5 rounded border border-[#E8E2D5]">
                    Complimentary
                  </span>
                </div>

                <div className="flex justify-between text-[#5A554C]">
                  <span>Estimated Duties & Tax (10%)</span>
                  <span className="font-mono text-[#1C1A17] font-bold">
                    ৳{Math.round(getCartTotal() * 0.1).toLocaleString()}
                  </span>
                </div>

                <div className="border-t border-[#E8E2D5] pt-4 flex justify-between items-baseline text-sm">
                  <span className="font-bold text-[#1C1A17] uppercase tracking-wider text-xs">
                    Total Acquisition
                  </span>
                  <span className="font-serif font-bold text-2xl text-[#1C1A17]">
                    ৳{Math.round(getCartTotal() * 1.1).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                className="group w-full py-4 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 text-center"
              >
                <Lock className="w-3.5 h-3.5 text-[#D4AF37] group-hover:text-white transition-colors" />
                <span>Proceed to Checkout</span>
              </Link>

              {/* Security Guarantee */}
              <div className="pt-2 text-center space-y-2">
                <div className="inline-flex items-center gap-1.5 text-[10px] text-[#7A7468] uppercase tracking-widest font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Encrypted 256-Bit Maison Protocol</span>
                </div>
              </div>

            </aside>

          </div>
        </main>
      </div>
    </Layout>
  );
}