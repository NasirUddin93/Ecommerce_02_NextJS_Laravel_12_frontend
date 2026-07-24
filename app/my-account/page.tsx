"use client";
export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiUrl, adminToken } from "../common/http";
import Layout from "../components/Layouts";
import {
  User, ShoppingBag, Heart, Settings, LogOut,
  ChevronRight, Crown, Mail, Calendar, Lock,
  Save, AlertCircle, Eye, EyeOff,
  Clock, CheckCircle2, XCircle,
} from "lucide-react";

// ─── Types ───
interface UserData {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at?: string;
}

interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  discount_amount: number;
  shipping_fee: number;
  final_amount: number;
  status: string;
  created_at: string;
}

interface WishlistItem {
  id: number;
  user_id: number;
  product_id: number;
  product?: { id: number; name: string; base_price: number };
}

// ─── Sidebar sections ───
type Section = "overview" | "orders" | "profile" | "wishlist";

const SECTIONS: { id: Section; label: string; icon: any }[] = [
  { id: "overview", label: "Overview", icon: User },
  { id: "orders", label: "My Orders", icon: ShoppingBag },
  { id: "profile", label: "Profile Settings", icon: Settings },
  { id: "wishlist", label: "Wishlist", icon: Heart },
];

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-50 border border-amber-200 text-amber-800",
  paid: "bg-emerald-50 border border-emerald-200 text-emerald-800",
  shipped: "bg-blue-50 border border-blue-200 text-blue-800",
  delivered: "bg-purple-50 border border-purple-200 text-purple-800",
  cancelled: "bg-rose-50 border border-rose-200 text-rose-700",
};

export default function MyAccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [loading, setLoading] = useState(true);

  // Profile form state
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Orders & Wishlist data
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  // Check login and fetch data
  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("adminToken");
    const stored = localStorage.getItem("adminUser");
    if (!token || !stored) {
      router.push("/auth/login");
      return;
    }
    try {
      const parsed = JSON.parse(stored);
      setUser(parsed);
      setEditName(parsed.name || "");
      setEditEmail(parsed.email || "");
      fetchUserData(parsed.id, token);
    } catch {
      router.push("/auth/login");
    }
  }, [router]);

  const fetchUserData = async (userId: number, token: string) => {
    try {
      const [ordersRes, wishlistRes] = await Promise.all([
        fetch(`${apiUrl}/orders`, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        }),
        fetch(`${apiUrl}/wishlists`, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        }),
      ]);
      const ordersData = await ordersRes.json();
      const wishlistData = await wishlistRes.json();

      // Client-side filter by current user (backend doesn't support ?user_id= filtering yet)
      const userOrders = (ordersData.data || []).filter((o: Order) => o.user_id === userId);
      const userWishlist = (wishlistData.data || []).filter((w: WishlistItem) => w.user_id === userId);

      setOrders(userOrders);
      setWishlist(userWishlist);
    } catch (err) {
      console.error("Error fetching user data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Update profile
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const body: any = { name: editName, email: editEmail };
      if (editPassword) body.password = editPassword;

      const res = await fetch(`${apiUrl}/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        const updated = { ...user, name: editName, email: editEmail };
        setUser(updated);
        localStorage.setItem("adminUser", JSON.stringify(updated));
        setEditPassword("");
        setSaveMsg("✅ Profile updated successfully!");
      } else {
        setSaveMsg("❌ " + (data.message || "Update failed"));
      }
    } catch {
      setSaveMsg("❌ Failed to connect to server");
    } finally {
      setSaving(false);
    }
  };

  // Handle sign out
  const handleSignOut = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    router.push("/");
  };

  // Format helpers
  const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "—";
  const fmtAmt = (v: number) => `৳${Math.round(v).toLocaleString()}`;

  // Sidebar Component
  const Sidebar = () => (
    <aside className="lg:w-72 flex-shrink-0">
      <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-sm overflow-hidden lg:sticky lg:top-28">
        {/* Profile Card */}
        <div className="p-6 text-center border-b border-[#E8E2D5] bg-gradient-to-b from-[#FAF8F5] to-transparent">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#1C1A17] flex items-center justify-center text-[#D4AF37] text-xl font-bold font-mono shadow-md mb-3">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <h2 className="text-lg font-serif font-bold text-[#1C1A17]">{user?.name || "Loading..."}</h2>
          <p className="text-xs text-[#5A554C] mt-0.5">{user?.email}</p>
          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#C5A059]/30 text-[9px] font-bold uppercase tracking-wider text-[#8C6D2B]">
            {user?.role === "admin" ? "Executive" : "Patron"}
          </span>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all duration-200 text-left ${
                  isActive
                    ? "bg-[#1C1A17] text-[#D4AF37] shadow-sm"
                    : "text-[#5A554C] hover:text-[#1C1A17] hover:bg-[#FAF8F5]"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#D4AF37]" : "text-[#8C6D2B]"}`} />
                <span className="font-semibold">{sec.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto text-[#D4AF37]" />}
              </button>
            );
          })}

          <div className="border-t border-[#E8E2D5] my-2" />

          {/* Sign Out */}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-rose-700 hover:bg-rose-50 transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </nav>
      </div>
    </aside>
  );

  // ─── OVERVIEW SECTION ───
  const OverviewSection = () => (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">Dashboard</span>
        <h2 className="text-2xl font-serif text-[#1C1A17]">Welcome back, {user?.name?.split(" ")[0] || "Valued Patron"}</h2>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/80 rounded-xl p-5 border border-[#E8E2D5] shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#8C6D2B]">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-[#C5A059]" />
          </div>
          <p className="text-2xl font-mono font-bold text-[#1C1A17]">{orders.length}</p>
          <p className="text-[10px] text-[#5A554C]">Lifetime reservations</p>
        </div>
        <div className="bg-white/80 rounded-xl p-5 border border-[#E8E2D5] shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#8C6D2B]">Wishlist</span>
            <Heart className="w-4 h-4 text-[#C5A059]" />
          </div>
          <p className="text-2xl font-mono font-bold text-[#1C1A17]">{wishlist.length}</p>
          <p className="text-[10px] text-[#5A554C]">Saved curations</p>
        </div>
        <div className="bg-white/80 rounded-xl p-5 border border-[#E8E2D5] shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#8C6D2B]">Member Since</span>
            <Calendar className="w-4 h-4 text-[#C5A059]" />
          </div>
          <p className="text-lg font-mono font-bold text-[#1C1A17]">{fmtDate(user?.created_at)}</p>
          <p className="text-[10px] text-[#5A554C]">Patronage start date</p>
        </div>
      </div>

      {/* Recent Orders Preview */}
      <div className="bg-white/80 rounded-xl border border-[#E8E2D5] shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-serif font-bold text-[#1C1A17]">Recent Reservations</h3>
          <button onClick={() => setActiveSection("orders")} className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D2B] hover:text-[#1C1A17] transition-colors flex items-center gap-1">
            View All <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        {orders.length === 0 ? (
          <p className="text-xs text-[#5A554C] py-6 text-center">No orders yet. Start exploring our collection!</p>
        ) : (
          <div className="space-y-2">
            {orders.slice(0, 4).map((o) => (
              <div key={o.id} className="flex items-center justify-between py-2.5 border-b border-[#E8E2D5] last:border-0">
                <div>
                  <p className="text-xs font-mono font-bold text-[#8C6D2B]">#ACQ-{o.id}</p>
                  <p className="text-[10px] text-[#5A554C]">{fmtDate(o.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-[#1C1A17]">{fmtAmt(o.final_amount)}</p>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider mt-0.5 ${STATUS_BADGE[o.status] || ""}`}>
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ─── ORDERS SECTION ───
  const OrdersSection = () => (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">Acquisitions</span>
        <h2 className="text-2xl font-serif text-[#1C1A17]">My Order History</h2>
      </div>

      {loading ? (
        <div className="text-center py-12 bg-white/80 rounded-xl border border-[#E8E2D5]">
          <p className="text-xs font-bold uppercase tracking-widest text-[#8C6D2B]">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 bg-white/80 rounded-xl border border-[#E8E2D5]">
          <ShoppingBag className="w-8 h-8 text-[#C5A059] mx-auto mb-3" />
          <p className="text-sm font-serif text-[#1C1A17] mb-1">No orders yet</p>
          <p className="text-xs text-[#5A554C]">Browse our collection and place your first order.</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white/90 backdrop-blur-md rounded-xl border border-[#E8E2D5] shadow-sm">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8E2D5] text-[#8C6D2B] font-bold uppercase tracking-widest text-[10px] bg-[#FAF8F5]">
                <th className="px-5 py-3">Order Ref</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D5]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#FFFDF9] transition-colors">
                  <td className="px-5 py-3.5 font-mono font-bold text-[#8C6D2B]">#ACQ-{o.id}</td>
                  <td className="px-5 py-3.5 text-[#5A554C]">{fmtDate(o.created_at)}</td>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#1C1A17] text-right">{fmtAmt(o.final_amount)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${STATUS_BADGE[o.status] || ""}`}>
                      {o.status === "paid" ? <CheckCircle2 className="w-2.5 h-2.5" /> : o.status === "cancelled" ? <XCircle className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // ─── PROFILE SETTINGS SECTION ───
  const ProfileSection = () => (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">Account</span>
        <h2 className="text-2xl font-serif text-[#1C1A17]">Profile Settings</h2>
      </div>

      <form onSubmit={handleUpdateProfile} className="bg-white/80 rounded-xl border border-[#E8E2D5] shadow-sm p-6 space-y-5">
        {/* Name */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-widest text-[#1C1A17] mb-2">Full Name</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C6D2B] w-4 h-4" />
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm rounded-xl focus:outline-none focus:border-[#1C1A17] transition-all"
              required
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-widest text-[#1C1A17] mb-2">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C6D2B] w-4 h-4" />
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm rounded-xl focus:outline-none focus:border-[#1C1A17] transition-all"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-widest text-[#1C1A17] mb-2">
            New Password <span className="text-[#5A554C] font-normal normal-case tracking-normal">(leave blank to keep current)</span>
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C6D2B] w-4 h-4" />
            <input
              type={showPassword ? "text" : "password"}
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-10 py-3 bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-sm rounded-xl focus:outline-none focus:border-[#1C1A17] transition-all"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C6D2B]">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Save Msg */}
        {saveMsg && (
          <div className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
            saveMsg.includes("✅") ? "bg-emerald-50 border border-emerald-200 text-emerald-800" : "bg-[#FFF9EE] border border-[#C5A059]/40 text-[#8C6D2B]"
          }`}>
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{saveMsg}</span>
          </div>
        )}

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300 shadow-md rounded-xl disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-[#D4AF37]" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );

  // ─── WISHLIST SECTION ───
  const WishlistSection = () => (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">Saved Curations</span>
        <h2 className="text-2xl font-serif text-[#1C1A17]">My Wishlist</h2>
      </div>

      {loading ? (
        <div className="text-center py-12 bg-white/80 rounded-xl border border-[#E8E2D5]">
          <p className="text-xs font-bold uppercase tracking-widest text-[#8C6D2B]">Loading wishlist...</p>
        </div>
      ) : wishlist.length === 0 ? (
        <div className="text-center py-12 bg-white/80 rounded-xl border border-[#E8E2D5]">
          <Heart className="w-8 h-8 text-[#C5A059] mx-auto mb-3" />
          <p className="text-sm font-serif text-[#1C1A17] mb-1">Your wishlist is empty</p>
          <p className="text-xs text-[#5A554C]">Save items you love to revisit later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {wishlist.map((w) => (
            <div key={w.id} className="bg-white/80 rounded-xl border border-[#E8E2D5] shadow-sm p-4 flex items-center justify-between hover:border-[#C5A059] transition-all">
              <div>
                <p className="text-sm font-serif font-semibold text-[#1C1A17]">{w.product?.name || `Product #${w.product_id}`}</p>
                <p className="text-xs font-mono font-bold text-[#8C6D2B] mt-1">{w.product?.base_price ? fmtAmt(w.product.base_price) : "—"}</p>
              </div>
              <button className="p-2 rounded-lg hover:bg-rose-50 text-rose-500 transition-colors">
                <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ─── RENDER SECTION CONTENT ───
  const renderSection = () => {
    switch (activeSection) {
      case "overview": return <OverviewSection />;
      case "orders": return <OrdersSection />;
      case "profile": return <ProfileSection />;
      case "wishlist": return <WishlistSection />;
      default: return <OverviewSection />;
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 selection:bg-[#C5A059] selection:text-white">
        {/* Page Header */}
        <div className="flex items-center gap-2 mb-8">
          <Crown className="w-5 h-5 text-[#8C6D2B]" />
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#8C6D2B]">Patron Suite</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <Sidebar />

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {renderSection()}
          </div>
        </div>
      </div>
    </Layout>
  );
}
