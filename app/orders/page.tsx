"use client";

import { useState } from "react";
import Link from "next/link";
import Layout from "../components/Layouts";
import {
  Crown,
  ShoppingBag,
  Truck,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  FileText,
  ChevronRight,
  Package,
  Sparkles,
} from "lucide-react";

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface Order {
  id: string;
  date: string;
  status: "Dispatched" | "In Atelier Curation" | "Delivered";
  total: number;
  trackingNumber: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  // Sample patron orders state
  const [orders] = useState<Order[]>([
    {
      id: "MAISON-2026-8941",
      date: "July 18, 2026",
      status: "Dispatched",
      total: 2695.0,
      trackingNumber: "DHL-EXPRESS-992014812",
      items: [
        {
          id: "item-1",
          name: "Silk Monogram Trench Coat",
          price: 2450.0,
          quantity: 1,
          image: "/women_fashon.jpg",
        },
        {
          id: "item-2",
          name: "Handcrafted Silk Pocket Square",
          price: 245.0,
          quantity: 1,
          image: "/men_fashon.jpg",
        },
      ],
    },
    {
      id: "MAISON-2026-7410",
      date: "June 02, 2026",
      status: "Delivered",
      total: 1850.0,
      trackingNumber: "FEDEX-VIP-330192831",
      items: [
        {
          id: "item-3",
          name: "Tailored Italian Cashmere Blazer",
          price: 1850.0,
          quantity: 1,
          image: "/men_fashon.jpg",
        },
      ],
    },
  ]);

  return (
    <Layout>
      <div className="min-h-screen bg-[#FAF8F5] text-[#1C1A17] font-sans antialiased selection:bg-[#C5A059] selection:text-white pb-24">

        {/* ==================== 1. PATRON PORTFOLIO HEADER ==================== */}
        <header className="relative bg-gradient-to-b from-[#F7F3EC] via-[#FAF8F5] to-[#FAF8F5] border-b border-[#E8E2D5] py-12 overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-[#D4AF37]/10 rounded-full blur-[140px] pointer-events-none" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-[#D4AF37]/30 shadow-sm backdrop-blur-md mb-3">
              <Crown className="w-3.5 h-3.5 text-[#C5A059]" />
              <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#8C6D2B]">
                Maison Patron Portal • Acquisition Ledger
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-serif text-[#111111] tracking-tight mb-2">
              Your Acquisition Portfolio
            </h1>
            <p className="text-xs sm:text-sm text-[#5A554C] font-light max-w-md mx-auto">
              Review historical reservations, white-glove dispatch status, and authenticity verification records.
            </p>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">

          {orders.length === 0 ? (
            /* ==================== 2. EMPTY ORDERS STATE ==================== */
            <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-sm p-12 text-center space-y-6 max-w-md mx-auto my-12 relative overflow-hidden">
              <div className="w-20 h-20 mx-auto rounded-full bg-[#FAF8F5] border border-[#C5A059]/40 flex items-center justify-center shadow-sm">
                <ShoppingBag className="w-9 h-9 text-[#8C6D2B]" />
              </div>

              <div>
                <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#8C6D2B] block mb-1">
                  No Reservations Recorded
                </span>
                <h2 className="text-2xl font-serif text-[#1C1A17]">
                  Your Portfolio is Empty
                </h2>
                <p className="text-xs text-[#5A554C] font-light leading-relaxed mt-2">
                  You have not initiated any masterwork acquisitions. Explore our curated collections to reserve your first piece.
                </p>
              </div>

              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 w-full py-4 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-md group"
              >
                <span>Explore Masterpieces</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:text-white group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          ) : (
            /* ==================== 3. POPULATED ORDERS LEDGER ==================== */
            <div className="space-y-8">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-sm hover:border-[#C5A059] transition-all duration-300 overflow-hidden"
                >
                  {/* Order Top Bar */}
                  <div className="bg-[#FAF8F5] p-6 border-b border-[#E8E2D5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] block">
                          Reservation Reference
                        </span>
                        <span className="font-mono font-bold text-sm text-[#1C1A17]">
                          #{order.id}
                        </span>
                      </div>

                      <div className="h-8 w-px bg-[#E8E2D5] hidden sm:block" />

                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] block">
                          Acquisition Date
                        </span>
                        <span className="text-xs font-semibold text-[#1C1A17]">
                          {order.date}
                        </span>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${order.status === "Delivered"
                            ? "bg-[#FAF8F5] border border-[#C5A059]/40 text-[#8C6D2B]"
                            : "bg-[#FFF9EE] border border-[#C5A059]/40 text-[#B8860B]"
                          }`}
                      >
                        {order.status === "Delivered" ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
                        ) : (
                          <Truck className="w-3.5 h-3.5 text-[#C5A059]" />
                        )}
                        <span>{order.status}</span>
                      </span>
                    </div>
                  </div>

                  {/* Order Items List */}
                  <div className="p-6 divide-y divide-[#E8E2D5]">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-6"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-20 bg-[#EFECE6] rounded-xl border border-[#E8E2D5] overflow-hidden flex-shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover object-center"
                            />
                          </div>

                          <div>
                            <h3 className="font-serif font-semibold text-sm text-[#1C1A17] mb-1">
                              {item.name}
                            </h3>
                            <p className="text-xs text-[#7A7468] font-light">
                              Quantity:{" "}
                              <span className="font-mono font-bold text-[#1C1A17]">
                                {item.quantity}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="font-mono font-bold text-sm text-[#1C1A17]">
                            ${item.price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Footer Toolbar */}
                  <div className="p-6 bg-white border-t border-[#E8E2D5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs text-[#7A7468] font-light">
                        Tracking Code:{" "}
                        <span className="font-mono font-semibold text-[#8C6D2B]">
                          {order.trackingNumber}
                        </span>
                      </span>

                      <button
                        onClick={() =>
                          alert(`Tracking details for ${order.trackingNumber} dispatched to SMS/Email.`)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1C1A17] hover:text-[#C5A059] transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#8C6D2B]" />
                        <span>Certificate & Tracking</span>
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-[#7A7468] uppercase font-bold tracking-widest block -mb-1">
                        Total Valuation
                      </span>
                      <span className="font-serif font-bold text-xl text-[#1C1A17]">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

          {/* Maison Authenticity Footer Mark */}
          <div className="mt-16 text-center pt-8 border-t border-[#E8E2D5]">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#7A7468] uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
              <span>All acquisitions certified with Maison Passkey Authenticity</span>
            </div>
          </div>

        </main>
      </div>
    </Layout>
  );
}