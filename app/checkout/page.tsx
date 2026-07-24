"use client";

import { useState } from "react";
import { useCart } from "../contexts/CartContext";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Lock,
  ArrowLeft,
  CheckCircle,
  Crown,
  Sparkles,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import Layout from "../components/Layouts";

interface CheckoutFormData {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  nameOnCard: string;
}

export default function CheckoutPage() {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [formData, setFormData] = useState<CheckoutFormData>({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    nameOnCard: "",
  });

  const subtotal = getCartTotal();
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Simulate API call to process payment
      await new Promise((resolve) => setTimeout(resolve, 2000));

      setOrderComplete(true);
      clearCart();
    } catch (error) {
      console.error("Checkout error:", error);
      alert("There was an error processing your reservation. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // ==================== 1. EMPTY CART STATE ====================
  if (cartItems.length === 0 && !orderComplete) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center bg-[#FAF8F5] py-20 px-4 font-sans antialiased selection:bg-[#C5A059] selection:text-white">
          <div className="max-w-md w-full bg-white/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/40 shadow-xl p-8 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#FAF8F5] border border-[#C5A059]/40 flex items-center justify-center shadow-sm">
              <Crown className="w-8 h-8 text-[#8C6D2B]" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#8C6D2B] block mb-1">
                Maison Acquisition
              </span>
              <h2 className="text-3xl font-serif text-[#1C1A17]">Your Cart is Empty</h2>
              <p className="text-xs text-[#5A554C] font-light leading-relaxed mt-2">
                Please select your desired masterwork artifacts from our catalog before proceeding to checkout.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 w-full py-4 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-md group"
            >
              <span>Return to Catalog</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:text-white group-hover:translate-x-1 transition-all" />
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  // ==================== 2. ORDER CONFIRMED STATE ====================
  if (orderComplete) {
    return (
      <Layout>
        <div className="min-h-[75vh] flex items-center justify-center bg-[#FAF8F5] py-20 px-4 font-sans antialiased selection:bg-[#C5A059] selection:text-white">
          <div className="max-w-lg w-full bg-white/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/40 shadow-2xl p-8 sm:p-12 text-center space-y-6 relative overflow-hidden">
            {/* Ambient Lighting */}
            <div className="absolute -top-20 -left-20 w-60 h-60 bg-[#D4AF37]/10 rounded-full blur-[90px] pointer-events-none" />

            <div className="w-20 h-20 mx-auto rounded-full bg-[#FAF8F5] border border-[#C5A059]/50 flex items-center justify-center shadow-md">
              <CheckCircle className="w-10 h-10 text-[#8C6D2B]" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#8C6D2B] block mb-1">
                Maison Reservation Confirmed
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif text-[#1C1A17]">Acquisition Confirmed</h1>
              <p className="text-xs text-[#5A554C] font-light leading-relaxed mt-3">
                Thank you for your patronage. Your order has been securely processed and dispatched to our master logistics team for white-glove packaging.
              </p>
            </div>
            <div className="pt-4 space-y-3">
              <Link
                href="/orders"
                className="inline-flex items-center justify-center gap-2 w-full py-4 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-md group"
              >
                <span>Review Acquisition Portfolio</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:text-white group-hover:translate-x-1 transition-all" />
              </Link>
              <Link
                href="/"
                className="block text-center text-xs font-bold uppercase tracking-wider text-[#7A7468] hover:text-[#1C1A17] transition-colors pt-2"
              >
                Return to Maison Homepage
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // ==================== 3. MAIN CHECKOUT FORM ====================
  return (
    <Layout>
      <div className="min-h-screen bg-[#FAF8F5] text-[#1C1A17] font-sans antialiased selection:bg-[#C5A059] selection:text-white pb-24">

        {/* Header */}
        <header className="relative bg-gradient-to-b from-[#F7F3EC] via-[#FAF8F5] to-[#FAF8F5] border-b border-[#E8E2D5] py-12 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8C6D2B] hover:text-[#1C1A17] transition-colors mb-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Acquisition Bag</span>
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-[#D4AF37]/30 shadow-sm backdrop-blur-md mb-2">
                  <Crown className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#8C6D2B]">
                    Maison Checkout Protocol
                  </span>
                </div>
                <h1 className="text-4xl sm:text-5xl font-serif text-[#111111] tracking-tight">
                  Finalize Acquisition
                </h1>
              </div>

              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7A7468] uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                <span>256-Bit Encrypted Protocol</span>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

            {/* CHECKOUT FORM */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-sm p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-8">

                {/* Contact Information */}
                <div>
                  <h2 className="text-xl font-serif font-semibold text-[#1C1A17] mb-4 pb-2 border-b border-[#E8E2D5]">
                    Contact Specifications
                  </h2>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                      Executive Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      placeholder="patron@maison.com"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] focus:ring-1 focus:ring-[#1C1A17] transition-all shadow-inner"
                    />
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <h2 className="text-xl font-serif font-semibold text-[#1C1A17] mb-4 pb-2 border-b border-[#E8E2D5]">
                    White-Glove Shipping Destination
                  </h2>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                        First Name
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        placeholder="Jean"
                        required
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] focus:ring-1 focus:ring-[#1C1A17] transition-all shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                        Last Name
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        placeholder="Dupont"
                        required
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] focus:ring-1 focus:ring-[#1C1A17] transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                      Street Address
                    </label>
                    <input
                      type="text"
                      name="address"
                      placeholder="Avenue Montaigne 12"
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] focus:ring-1 focus:ring-[#1C1A17] transition-all shadow-inner"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                        City
                      </label>
                      <input
                        type="text"
                        name="city"
                        placeholder="Paris"
                        required
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] focus:ring-1 focus:ring-[#1C1A17] transition-all shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                        State / Province
                      </label>
                      <input
                        type="text"
                        name="state"
                        placeholder="Île-de-France"
                        required
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] focus:ring-1 focus:ring-[#1C1A17] transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                        ZIP / Postal Code
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        placeholder="75008"
                        required
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] focus:ring-1 focus:ring-[#1C1A17] transition-all shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                        Country
                      </label>
                      <input
                        type="text"
                        name="country"
                        placeholder="France"
                        required
                        value={formData.country}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] focus:ring-1 focus:ring-[#1C1A17] transition-all shadow-inner"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Information */}
                <div>
                  <h2 className="text-xl font-serif font-semibold text-[#1C1A17] mb-4 pb-2 border-b border-[#E8E2D5]">
                    Private Payment Protocol
                  </h2>
                  <div className="bg-[#FAF8F5] border border-[#E8E2D5] rounded-2xl p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-[#8C6D2B]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1C1A17]">
                        Encrypted Payment Card
                      </span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                        Card Number
                      </label>
                      <input
                        type="text"
                        name="cardNumber"
                        placeholder="•••• •••• •••• ••••"
                        required
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-white border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] transition-all shadow-sm font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                        Name on Card
                      </label>
                      <input
                        type="text"
                        name="nameOnCard"
                        placeholder="JEAN DUPONT"
                        required
                        value={formData.nameOnCard}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-white border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] transition-all shadow-sm uppercase"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                          Expiration Date
                        </label>
                        <input
                          type="text"
                          name="expiryDate"
                          placeholder="MM / YY"
                          required
                          value={formData.expiryDate}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 bg-white border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] transition-all shadow-sm font-mono text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] mb-1.5">
                          Security CVV
                        </label>
                        <input
                          type="text"
                          name="cvv"
                          placeholder="•••"
                          required
                          value={formData.cvv}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 bg-white border border-[#E8E2D5] text-[#1C1A17] text-sm placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] transition-all shadow-sm font-mono text-center"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-4 bg-[#1C1A17] hover:bg-[#C5A059] disabled:bg-[#1C1A17]/60 text-white text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 group disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <>
                      <Sparkles className="w-4 h-4 text-[#D4AF37] animate-spin" />
                      <span>Authenticating Order...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-[#D4AF37] group-hover:text-white transition-colors" />
                      <span>Finalize Acquisition</span>
                    </>
                  )}
                </button>

              </form>
            </div>

            {/* ORDER ACQUISITION PORTFOLIO SUMMARY */}
            <aside className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5] p-6 sm:p-8 shadow-sm space-y-6">

              <div className="pb-4 border-b border-[#E8E2D5]">
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">
                  Reserved Artifacts
                </span>
                <h2 className="text-2xl font-serif text-[#1C1A17]">
                  Acquisition Portfolio
                </h2>
              </div>

              {/* Item List */}
              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                {cartItems.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex justify-between items-center text-xs pb-3 border-b border-[#FAF8F5] last:border-b-0"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] px-2.5 py-1 rounded-md font-mono font-bold">
                        {item.quantity}x
                      </span>
                      <span className="text-[#1C1A17] font-serif font-semibold">
                        {item.product.name}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-[#1C1A17]">
                      ৳{Math.round(Number(item.product.base_price) * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* Valuation Breakdown */}
              <div className="space-y-3 border-t border-[#E8E2D5] pt-4 text-xs font-medium">
                <div className="flex justify-between text-[#5A554C]">
                  <span>Subtotal Value</span>
                  <span className="font-mono text-[#1C1A17] font-bold">
                    ৳{Math.round(subtotal).toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[#5A554C]">
                  <span>White-Glove Delivery</span>
                  <span className="text-[#8C6D2B] font-bold uppercase text-[10px] tracking-wider bg-[#FAF8F5] px-2 py-0.5 rounded border border-[#E8E2D5]">
                    Complimentary
                  </span>
                </div>

                <div className="flex justify-between text-[#5A554C]">
                  <span>Estimated Tax (10%)</span>
                  <span className="font-mono text-[#1C1A17] font-bold">
                    ৳{Math.round(tax).toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-baseline border-t border-[#E8E2D5] pt-4">
                  <span className="font-bold text-[#1C1A17] uppercase tracking-wider text-xs">
                    Total Acquisition Sum
                  </span>
                  <span className="font-serif font-bold text-2xl text-[#1C1A17]">
                    ৳{Math.round(total).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Security Protocol Footer */}
              <div className="pt-2 text-center">
                <div className="inline-flex items-center gap-1.5 text-[10px] text-[#7A7468] uppercase tracking-widest font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>256-Bit Encrypted Maison Gateway</span>
                </div>
              </div>

            </aside>

          </div>
        </main>
      </div>
    </Layout>
  );
}