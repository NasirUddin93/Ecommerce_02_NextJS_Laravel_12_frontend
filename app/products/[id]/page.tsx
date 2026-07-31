"use client";
export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiUrl, adminToken, getImageUrl } from "../../common/http";
import { toggleWishlist } from "../../common/wishlist";
import Layout from "../../components/Layouts";
import { useCart } from "../../contexts/CartContext";
import {
  Star, ShoppingBag, Heart, Share2, Truck, ShieldCheck,
  RotateCcw, ChevronRight, ArrowLeft, Crown, Clock,
  CheckCircle2, XCircle, Minus, Plus, Sparkles, Gem,
  ChevronLeft, Package,
} from "lucide-react";

// ─── Types ───
interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  is_primary: boolean;
}

interface ProductDetail {
  id: number;
  name: string;
  sku: string;
  description: string;
  base_price: number;
  stock_quantity: number;
  weight: number;
  is_seasonal: boolean;
  seasonal_start_date?: string;
  seasonal_end_date?: string;
  status: string;
  category_id?: number;
  brand_id?: number;
  category?: { id: number; name: string };
  brand?: { id: number; name: string };
  images: ProductImage[];
  created_at: string;
  updated_at: string;
}

interface ReviewItem {
  id: number;
  user_id: number;
  product_id: number;
  rating: number;
  comment: string;
  user?: { id: number; name: string; email: string };
  created_at: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  const { addToCart } = useCart();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<ProductDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  // Review states
  const [canReview, setCanReview] = useState(false);
  const [hasExistingReview, setHasExistingReview] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewNotification, setReviewNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Check eligibility for review
  useEffect(() => {
    const checkEligible = async () => {
      try {
        const storedUser = localStorage.getItem("adminUser");
        let userId = "";
        if (storedUser) {
          try {
            const u = JSON.parse(storedUser);
            if (u && u.id) userId = u.id;
          } catch (e) {}
        }
        const res = await fetch(`${apiUrl}/reviews/check-eligibility?product_id=${productId}&user_id=${userId}`);
        const data = await res.json();
        if (data.can_review) {
          setCanReview(true);
          if (data.existing_review) {
            setHasExistingReview(true);
            setRatingInput(data.existing_review.rating);
            setCommentInput(data.existing_review.comment || "");
          } else {
            setHasExistingReview(false);
          }
        } else {
          setCanReview(false);
          setHasExistingReview(false);
        }
      } catch (err) {
        console.error("Error checking review eligibility:", err);
      }
    };
    if (productId) checkEligible();
  }, [productId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    setReviewNotification(null);

    try {
      const storedUser = localStorage.getItem("adminUser");
      let userId = 1;
      if (storedUser) {
        try {
          const u = JSON.parse(storedUser);
          if (u && u.id) userId = u.id;
        } catch (e) {}
      }

      const reqHeaders: HeadersInit = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };
      const token = adminToken();
      if (token) {
        reqHeaders["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`${apiUrl}/reviews`, {
        method: "POST",
        headers: reqHeaders,
        body: JSON.stringify({
          user_id: userId,
          product_id: Number(productId),
          rating: ratingInput,
          comment: commentInput,
        }),
      });

      const data = await res.json().catch(() => ({ message: "Server error occurred during submission." }));
      setSubmittingReview(false);

      if (!res.ok) {
        setReviewNotification({
          type: "error",
          message: data.message || "Failed to post review. Verified delivered acquisition required.",
        });
        return;
      }

      setHasExistingReview(true);
      setReviewNotification({
        type: "success",
        message: data.message || (hasExistingReview ? "Your review has been updated successfully!" : "Your patron review has been recorded!"),
      });

      // Refresh reviews list
      const revRes = await fetch(`${apiUrl}/reviews`);
      const revData = await revRes.json().catch(() => ({}));
      if (revData.data) {
        setReviews((revData.data as ReviewItem[]).filter((r) => r.product_id === Number(productId)));
      }
    } catch (err) {
      setSubmittingReview(false);
      setReviewNotification({
        type: "error",
        message: "Failed to connect to backend server.",
      });
    }
  };

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = adminToken();
        const headers: HeadersInit = { Accept: "application/json" };
        if (token) headers.Authorization = `Bearer ${token}`;

        // Fetch product + reviews + all products for related
        const [prodRes, revRes, allRes] = await Promise.all([
          fetch(`${apiUrl}/products/${productId}`, { headers }),
          fetch(`${apiUrl}/reviews`, { headers }),
          fetch(`${apiUrl}/products`, { headers }),
        ]);

        const prodData = await prodRes.json();
        const revData = await revRes.json();
        const allData = await allRes.json();

        if (prodData.success || prodData.data) {
          setProduct(prodData.data);
        }

        // Filter reviews for this product
        const allReviews: ReviewItem[] = revData.data || [];
        setReviews(allReviews.filter((r) => r.product_id === Number(productId)));

        // Set related products (same category, exclude current)
        if (allData.data && prodData.data) {
          const allProds: ProductDetail[] = allData.data;
          setRelatedProducts(
            allProds
              .filter((p) => p.category_id === prodData.data.category_id && p.id !== prodData.data.id)
              .slice(0, 4)
          );
        }
        // Check initial wishlist status
        if (token) {
          try {
            const wishRes = await fetch(`${apiUrl}/wishlists`, { headers });
            const wishData = await wishRes.json();
            const storedUser = localStorage.getItem("adminUser");
            if (storedUser && wishData.data) {
              const u = JSON.parse(storedUser);
              const exists = wishData.data.some((w: any) => w.user_id === u.id && Number(w.product_id) === Number(productId));
              setIsWishlisted(exists);
            }
          } catch (e) {}
        }
      } catch (err) {
        console.error("Error fetching product:", err);
      } finally {
        setLoading(false);
      }
    };

    if (productId) fetchProduct();
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      id: product.id,
      name: product.name,
      base_price: product.base_price,
      stock_quantity: product.stock_quantity,
    } as any);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWishlist = async () => {
    if (!product) return;
    const res = await toggleWishlist(product.id);
    if (res.success) {
      setIsWishlisted(res.added);
    }
  };

  const formatPrice = (price: number) =>
    `৳${Math.round(price).toLocaleString()}`;

  const renderStars = (rating: number) =>
    Array.from({ length: 5 }).map((_, i) => (
      <Star key={i} className={`w-4 h-4 ${i < Math.floor(rating) ? "text-[#C5A059] fill-[#C5A059]" : "text-[#E8E2D5]"}`} />
    ));

  // Loading state
  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="animate-pulse space-y-8">
            <div className="h-6 w-32 bg-[#E8E2D5] rounded" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="aspect-square bg-[#E8E2D5] rounded-2xl" />
              <div className="space-y-4">
                <div className="h-4 w-24 bg-[#E8E2D5] rounded" />
                <div className="h-8 w-3/4 bg-[#E8E2D5] rounded" />
                <div className="h-4 w-1/2 bg-[#E8E2D5] rounded" />
                <div className="h-12 w-1/3 bg-[#E8E2D5] rounded" />
                <div className="h-20 w-full bg-[#E8E2D5] rounded" />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-[#FAF8F5] border border-[#E8E2D5] flex items-center justify-center mb-6">
            <Package className="w-8 h-8 text-[#8C6D2B]" />
          </div>
          <h2 className="text-3xl font-serif text-[#1C1A17] mb-2">Masterpiece Not Found</h2>
          <p className="text-sm text-[#5A554C] mb-8">The piece you're looking for has been vaulted or doesn't exist.</p>
          <button onClick={() => router.push("/shop")} className="px-8 py-3 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-[0.2em] transition-all rounded-xl">
            Return to Gallery
          </button>
        </div>
      </Layout>
    );
  }

  const images = product.images || [];
  const avgRating = reviews.length > 0 ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;
  const inStock = product.stock_quantity > 0 && product.status === "active";

  return (
    <Layout>
      <div className="bg-[#FAF8F5] text-[#1C1A17] selection:bg-[#C5A059] selection:text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* ─── Breadcrumbs ─── */}
          <nav className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#7A7468] mb-6">
            <button onClick={() => router.push("/")} className="hover:text-[#1C1A17] transition-colors">Maison Home</button>
            <span className="text-[#C5A059]">•</span>
            <button onClick={() => router.push("/shop")} className="hover:text-[#1C1A17] transition-colors">Gallery</button>
            <span className="text-[#C5A059]">•</span>
            {product.category && <span className="hover:text-[#1C1A17] transition-colors cursor-pointer">{product.category.name}</span>}
            <span className="text-[#C5A059]">•</span>
            <span className="text-[#1C1A17] font-semibold truncate max-w-[200px]">{product.name}</span>
          </nav>

          {/* ─── BACK BUTTON ─── */}
          <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-xs text-[#8C6D2B] hover:text-[#1C1A17] transition-colors mb-6 group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="font-bold uppercase tracking-wider">Return</span>
          </button>

          {/* ═══════════════════════════════════════════ */}
          {/* MAIN PRODUCT SECTION */}
          {/* ═══════════════════════════════════════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">

            {/* ─── LEFT: IMAGE GALLERY ─── */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border border-[#E8E2D5] shadow-sm group">
                {images.length > 0 ? (
                  <img
                    src={getImageUrl(images[selectedImage]?.image_url || images[0]?.image_url)}
                    alt={product.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#FAF8F5] to-[#EFECE6] flex items-center justify-center">
                    <span className="text-[#9E988D] text-sm font-semibold uppercase tracking-widest">{product.name}</span>
                  </div>
                )}

                {/* Image navigation arrows */}
                {images.length > 1 && (
                  <>
                    <button onClick={() => setSelectedImage((p) => (p > 0 ? p - 1 : images.length - 1))}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md shadow-lg flex items-center justify-center hover:bg-white transition-all opacity-0 group-hover:opacity-100">
                      <ChevronLeft className="w-5 h-5 text-[#1C1A17]" />
                    </button>
                    <button onClick={() => setSelectedImage((p) => (p < images.length - 1 ? p + 1 : 0))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md shadow-lg flex items-center justify-center hover:bg-white transition-all opacity-0 group-hover:opacity-100">
                      <ChevronRight className="w-5 h-5 text-[#1C1A17]" />
                    </button>
                  </>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {Boolean(product.is_seasonal) && (
                    <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#8C6D2B] border border-[#C5A059]/40 text-[10px] font-bold uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3" /> Seasonal
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <button onClick={handleWishlist}
                    className={`w-10 h-10 rounded-full bg-white/90 backdrop-blur-md shadow-lg flex items-center justify-center transition-all hover:scale-110 ${
                      isWishlisted ? "text-rose-600" : "text-[#1C1A17] hover:text-rose-600"
                    }`}>
                    <Heart className={`w-5 h-5 ${isWishlisted ? "fill-rose-600" : ""}`} />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-md shadow-lg flex items-center justify-center text-[#1C1A17] hover:scale-110 transition-all">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Image counter */}
                {images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md shadow-sm text-[10px] font-mono font-bold text-[#8C6D2B]">
                    {selectedImage + 1} / {images.length}
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, idx) => (
                    <button key={img.id || idx} onClick={() => setSelectedImage(idx)}
                      className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                        idx === selectedImage ? "border-[#C5A059] ring-2 ring-[#C5A059]/30" : "border-[#E8E2D5] hover:border-[#C5A059]/60"
                      }`}>
                      <img src={getImageUrl(img.image_url)} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ─── RIGHT: PRODUCT INFO ─── */}
            <div className="space-y-6">
              {/* Brand & Category */}
              <div>
                {product.brand && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B]">{product.brand.name}</span>
                )}
                <div className="flex items-center gap-2 mt-1">
                  <h1 className="text-3xl sm:text-4xl font-serif text-[#1C1A17] tracking-tight">{product.name}</h1>
                </div>
                {product.category && (
                  <p className="text-xs text-[#5A554C] mt-1">{product.category.name} • SKU: {product.sku}</p>
                )}
              </div>

              {/* Rating */}
              <div className="flex items-center gap-3">
                <div className="flex gap-0.5">{renderStars(avgRating || 5)}</div>
                <span className="text-sm font-mono font-bold text-[#8C6D2B]">{avgRating || 5}.0</span>
                <span className="text-xs text-[#5A554C]">({reviews.length} reviews)</span>
                <span className={`ml-auto text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1 ${
                  inStock ? "bg-emerald-50 border border-emerald-200 text-emerald-800" : "bg-rose-50 border border-rose-200 text-rose-700"
                }`}>
                  {inStock ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {inStock ? "In Stock" : "Sold Out"}
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-serif font-bold text-[#1C1A17]">{formatPrice(product.base_price)}</span>
                {product.weight && (
                  <span className="text-xs text-[#5A554C]">{product.weight} kg</span>
                )}
              </div>

              {/* Description */}
              <div className="border-t border-b border-[#E8E2D5] py-5">
                <p className="text-sm text-[#5A554C] leading-relaxed font-light">
                  {product.description || "A masterfully curated piece from our exclusive atelier collection."}
                </p>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C6D2B]">Quantity</span>
                <div className="flex items-center border border-[#E8E2D5] rounded-xl bg-white shadow-sm">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-3 text-[#1C1A17] hover:bg-[#FAF8F5] transition-colors rounded-l-xl">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-5 py-3 font-mono font-bold text-[#1C1A17] min-w-[3rem] text-center">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                    className="px-4 py-3 text-[#1C1A17] hover:bg-[#FAF8F5] transition-colors rounded-r-xl">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-[10px] text-[#5A554C]">{product.stock_quantity} available</span>
              </div>

              {/* Add to Cart Button */}
              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className={`flex-1 py-4 rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-md flex items-center justify-center gap-3 ${
                    addedToCart
                      ? "bg-emerald-600 text-white"
                      : inStock
                      ? "bg-[#1C1A17] hover:bg-[#C5A059] text-white hover:shadow-xl hover:-translate-y-0.5"
                      : "bg-[#E8E2D5] text-[#9E988D] cursor-not-allowed"
                  }`}
                >
                  <ShoppingBag className={`w-4 h-4 ${addedToCart ? "" : "text-[#D4AF37]"}`} />
                  {addedToCart ? "✓ Added to Cart" : inStock ? "Acquire Masterpiece" : "Vault Reserved"}
                </button>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-[#E8E2D5]">
                  <Truck className="w-5 h-5 text-[#C5A059]" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1A17]">Free Shipping</p>
                    <p className="text-[9px] text-[#5A554C]">On orders over ৳20,000</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-[#E8E2D5]">
                  <RotateCcw className="w-5 h-5 text-[#C5A059]" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1A17]">Easy Returns</p>
                    <p className="text-[9px] text-[#5A554C]">30-day concierge</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-[#E8E2D5]">
                  <ShieldCheck className="w-5 h-5 text-[#C5A059]" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1A17]">Authenticity</p>
                    <p className="text-[9px] text-[#5A554C]">Certificate included</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-[#E8E2D5]">
                  <Gem className="w-5 h-5 text-[#C5A059]" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1A17]">Premium Packaging</p>
                    <p className="text-[9px] text-[#5A554C]">Signature linen box</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════ */}
          {/* REVIEWS SECTION */}
          {/* ═══════════════════════════════════════════ */}
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">Patron Feedback</span>
                <h2 className="text-2xl font-serif text-[#1C1A17]">Client Reviews</h2>
              </div>
              <div className="flex items-center gap-2 bg-white/80 border border-[#E8E2D5] rounded-xl px-4 py-2 shadow-sm">
                <div className="flex gap-0.5">{renderStars(avgRating || 5)}</div>
                <span className="text-sm font-bold text-[#1C1A17]">{avgRating || 5}.0</span>
                <span className="text-xs text-[#5A554C]">({reviews.length})</span>
              </div>
            </div>

            {/* Review Form / Eligibility Banner */}
            <div className="mb-8 p-6 bg-white/90 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-sm">
              {canReview ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-serif font-bold text-[#1C1A17]">
                        {hasExistingReview ? "Edit Your Patron Review" : "Write Your Patron Review"}
                      </h3>
                      <p className="text-[11px] text-[#5A554C]">
                        {hasExistingReview ? "You have already reviewed this item. Updating will replace your existing review." : "Verified Acquisition • Share your experience with this item"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRatingInput(star)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star className={`w-5 h-5 ${star <= ratingInput ? "fill-[#C5A059] text-[#C5A059]" : "text-gray-300"}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Describe the craftsmanship, quality, and overall experience..."
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl p-3 text-xs text-[#1C1A17] focus:outline-none focus:border-[#C5A059] transition-all resize-none font-medium"
                    required
                  />

                  {reviewNotification && (
                    <div className={`p-3 rounded-lg text-xs font-semibold ${reviewNotification.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"}`}>
                      {reviewNotification.message}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="px-6 py-2.5 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-md disabled:opacity-50"
                    >
                      {submittingReview ? (hasExistingReview ? "Updating Review..." : "Submitting Review...") : (hasExistingReview ? "Update Review" : "Submit Review")}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center gap-3 text-xs text-[#5A554C]">
                  <ShieldCheck className="w-5 h-5 text-[#8C6D2B] flex-shrink-0" />
                  <p>
                    <strong className="text-[#1C1A17] font-semibold">Verified Acquisition Required:</strong> Reviews are strictly reserved for patrons with a confirmed delivered order for this product.
                  </p>
                </div>
              )}
            </div>

            {reviews.length === 0 ? (
              <div className="text-center py-12 bg-white/80 rounded-2xl border border-[#E8E2D5]">
                <Heart className="w-8 h-8 text-[#C5A059] mx-auto mb-3" />
                <p className="text-sm font-serif text-[#1C1A17] mb-1">No reviews yet</p>
                <p className="text-xs text-[#5A554C]">Be the first to share your experience with this masterpiece.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.slice(0, 5).map((review) => (
                  <div key={review.id} className="bg-white/80 rounded-xl border border-[#E8E2D5] p-5 shadow-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#1C1A17] flex items-center justify-center text-[#D4AF37] text-sm font-bold font-mono">
                          {review.user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="text-sm font-serif font-semibold text-[#1C1A17]">{review.user?.name || "Anonymous Patron"}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="flex gap-0.5">
                              {renderStars(review.rating)}
                            </div>
                            <span className="text-[10px] text-[#5A554C]">
                              {new Date(review.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short" })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-[#5A554C] leading-relaxed">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ═══════════════════════════════════════════ */}
          {/* RELATED PRODUCTS */}
          {/* ═══════════════════════════════════════════ */}
          {relatedProducts.length > 0 && (
            <section className="mb-16">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">Curated Selection</span>
                  <h2 className="text-2xl font-serif text-[#1C1A17]">You May Also Desire</h2>
                </div>
                <button onClick={() => router.push("/shop")}
                  className="text-xs font-bold uppercase tracking-wider text-[#8C6D2B] hover:text-[#1C1A17] transition-colors flex items-center gap-1">
                  View All <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((rp) => (
                  <div key={rp.id}
                    onClick={() => router.push(`/products/${rp.id}`)}
                    className="bg-white/90 backdrop-blur-md rounded-2xl overflow-hidden border border-[#E8E2D5] hover:border-[#C5A059] shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group"
                  >
                    <div className="aspect-[4/5] bg-[#EFECE6] relative overflow-hidden">
                      {rp.images?.[0] ? (
                        <img src={getImageUrl(rp.images[0].image_url)} alt={rp.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#FAF8F5] to-[#EFECE6] flex items-center justify-center">
                          <span className="text-[#9E988D] text-xs font-semibold uppercase tracking-widest text-center px-4">{rp.name}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1C1A17]/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D2B]">{rp.brand?.name || ""}</p>
                      <h3 className="text-sm font-serif font-semibold text-[#1C1A17] mt-0.5 line-clamp-1">{rp.name}</h3>
                      <p className="text-base font-mono font-bold text-[#1C1A17] mt-2">{formatPrice(rp.base_price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>
      </div>
    </Layout>
  );
}
