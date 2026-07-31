"use client";
export const dynamic = "force-dynamic";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiUrl } from "../common/http";
import { Category, CategoryGridConfig } from "../types/category";
import CategoryCard from "../components/CategoryCard";
import CategoryBanner from "../components/CategoryBanner";
import LayoutControls from "../components/LayoutControls";
import {
  Star, Sparkles, Compass, RotateCcw, X, ChevronRight,
} from "lucide-react";
import MainLayout from "../components/Layouts";

const categoryBanner = {
  id: "banner-1",
  title: "Atelier Collections",
  subtitle: "Curated Masterpieces & Signature Departments",
  description: "Explore our haute couture catalog and curated masterpieces.",
  tagline: "HAUTE COUTURE CATALOG",
  image: "/women_fashon.jpg",
  ctaText: "EXPLORE ALL PRODUCTS",
  ctaLink: "/sale",
  overlayColor: "#1C1A17",
  textColor: "#FAF8F5",
  badgeText: "MAISON EDITION",
};

export default function CategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedParent, setSelectedParent] = useState<string>("all");
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);

  const [gridConfig, setGridConfig] = useState<CategoryGridConfig>({
    columns: 4,
    gap: 6,
    aspectRatio: "4/3",
    showProductCount: true,
    showDescription: true,
    layout: "grid",
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${apiUrl}/categories`, {
          headers: { Accept: "application/json" },
        });
        const json = await res.json();
        const rawList = Array.isArray(json) ? json : (json.data && Array.isArray(json.data) ? json.data : []);
        if (rawList.length > 0) {
          const apiCats: Category[] = rawList.map((c: any, idx: number) => ({
            id: String(c.id),
            name: c.name,
            slug: String(c.id),
            description: c.description || `Explore our exclusive ${c.name} collection.`,
            image: c.image ? (c.image.startsWith("http") ? c.image : `http://127.0.0.1:8000${c.image.startsWith("/") ? "" : "/"}${c.image}`) : "/women_fashon.jpg",
            productCount: typeof c.products_count === "number" ? c.products_count : (c.products ? c.products.length : 0),
            subcategories: [],
            featured: c.status === 1,
            displayOrder: idx + 1,
          }));
          setCategories(apiCats);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      if (
        searchQuery &&
        !category.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !category.description.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      if (selectedParent !== "all" && category.slug !== selectedParent) {
        return false;
      }
      return true;
    });
  }, [categories, searchQuery, selectedParent]);

  const parentCategories = useMemo(() => {
    const list = categories.map((cat) => ({ value: cat.slug, label: cat.name }));
    return [{ value: "all", label: "All Atelier Departments" }, ...list];
  }, [categories]);

  const gridClasses = useMemo(() => {
    const colMap: Record<number, string> = {
      2: "grid-cols-1 sm:grid-cols-2",
      3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    };
    return `grid gap-8 ${colMap[gridConfig.columns] || "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"}`;
  }, [gridConfig.columns]);

  return (
    <MainLayout>
      <div className="min-h-screen bg-[#FAF8F5] text-[#1C1A17] font-sans antialiased selection:bg-[#C5A059] selection:text-white pb-24">
        <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="relative z-10 bg-white/80 backdrop-blur-md rounded-3xl border border-[#E8E2D5] shadow-xl p-6 lg:p-8 space-y-8 mb-8">
            <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/40 shadow-sm">
              <CategoryBanner
                banner={categoryBanner}
                onCtaClick={() => {}}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            </div>

            <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#E8E2D5] p-5 shadow-sm">
              <LayoutControls
                config={gridConfig}
                onConfigChange={setGridConfig}
                totalCategories={categories.length}
                filteredCount={filteredCategories.length}
              />
            </div>

            <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#E8E2D5] p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D2B]">
                    Department:
                  </span>
                  <div className="relative">
                    <select
                      value={selectedParent}
                      onChange={(e) => setSelectedParent(e.target.value)}
                      className="appearance-none bg-[#FAF8F5] border border-[#E8E2D5] text-[#1C1A17] text-xs font-semibold uppercase tracking-wider rounded-lg px-4 py-2.5 pr-8 focus:outline-none focus:border-[#C5A059] transition-colors cursor-pointer shadow-sm"
                    >
                      {parentCategories.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8C6D2B] absolute right-3 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20 bg-white/80 rounded-2xl border border-[#E8E2D5]">
              <p className="text-xs font-bold uppercase tracking-widest text-[#8C6D2B]">Loading Atelier Departments...</p>
            </div>
          ) : filteredCategories.length > 0 ? (
            <div className={gridClasses}>
              {filteredCategories.map((category) => (
                <div key={category.id} className="transition-transform duration-300 hover:-translate-y-1">
                  <CategoryCard
                    category={category}
                    layout="grid"
                    showDescription={gridConfig.showDescription}
                    showProductCount={gridConfig.showProductCount}
                    onCategoryClick={() => router.push(`/shop?category=${category.id}`)}
                    onQuickView={() => router.push(`/shop?category=${category.id}`)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 px-6 bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-sm my-8">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#FAF8F5] border border-[#C5A059]/40 flex items-center justify-center mb-6 shadow-sm">
                <Compass className="w-8 h-8 text-[#8C6D2B]" />
              </div>
              <h3 className="text-2xl font-serif text-[#1C1A17] mb-2">No Atelier Departments Found</h3>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedParent("all");
                }}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#1C1A17] hover:bg-[#C5A059] text-[#D4AF37] text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-md"
              >
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                Reset Gallery Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </MainLayout>
  );
}
