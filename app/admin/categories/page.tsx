"use client";

import { useEffect, useState } from "react";
import { apiUrl, adminToken } from "../../common/http";
import AdminLayout from "../AdminLayout";
import Pagination from "../components/Pagination";
import Link from "next/link";

// TypeScript interface for category
interface Category {
  id: number;
  name: string;
  description: string;
  status: number | string;
  image?: string | null;
}

const getImageUrl = (imagePath?: string | null) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  const baseUrl = apiUrl.replace(/\/api\/?$/, "");
  return `${baseUrl}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loader, setLoader] = useState(false);
  const [search, setSearch] = useState("");

  // View & Edit Modal States
  const [viewCategory, setViewCategory] = useState<Category | null>(null);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchCategories = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${apiUrl}/categories`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
      });

      const result = await res.json();
      setLoader(false);

      if (result.status === 200 && Array.isArray(result.data)) {
        setCategories(result.data);
      } else {
        console.error("Unexpected response:", result);
      }
    } catch (error) {
      setLoader(false);
      console.error("Error fetching categories:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      const res = await fetch(`${apiUrl}/categories/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${adminToken()}`,
        },
      });

      const result = await res.json();
      if (res.ok && (result.status === 200 || result.status === 204)) {
        setCategories((prev) => prev.filter((cat) => cat.id !== id));
      } else {
        alert("❌ Error deleting category: " + (result.message || "Failed to delete"));
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("Error deleting category!");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCategory) return;

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("name", editCategory.name);
      formData.append("description", editCategory.description || "");
      formData.append("status", String(editCategory.status));
      formData.append("_method", "PUT");
      if (editImageFile) {
        formData.append("image", editImageFile);
      }

      const res = await fetch(`${apiUrl}/categories/${editCategory.id}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
        body: formData,
      });

      const result = await res.json();
      setSaving(false);

      if (res.ok && (result.status === 200 || result.data)) {
        const updated = result.data || editCategory;
        setCategories((prev) =>
          prev.map((c) => (c.id === editCategory.id ? { ...c, ...updated } : c))
        );
        setEditCategory(null);
        setEditImageFile(null);
        setEditImagePreview(null);
      } else {
        alert("❌ Error updating category: " + (result.message || "Failed to update"));
      }
    } catch (error) {
      setSaving(false);
      console.error("Error updating category:", error);
      alert("Error updating category!");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Filter categories based on search text
  const filteredCategories = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(search.toLowerCase()) ||
      (category.description && category.description.toLowerCase().includes(search.toLowerCase()))
  );

  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  return (
    <AdminLayout>
      <div className="space-y-8 font-sans antialiased text-[#1C1A17] selection:bg-[#C5A059] selection:text-white">
        
        {/* Header Title & Actions */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#E8E2D5]">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D2B] block mb-1">
              Catalog Management
            </span>
            <h1 className="text-3xl font-serif text-[#1C1A17] tracking-tight">
              Product Categories
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64 pl-4 pr-4 py-2.5 bg-white border border-[#E8E2D5] text-[#1C1A17] text-xs placeholder-[#9E988D] rounded-xl focus:outline-none focus:border-[#1C1A17] transition-all shadow-inner"
              />
            </div>
            <Link
              href="/admin/categories/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300 shadow-sm rounded-xl"
            >
              <span>+ Add Category</span>
            </Link>
          </div>
        </div>

        {loader ? (
          <div className="text-center py-16 bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5]">
            <p className="text-xs font-bold uppercase tracking-widest text-[#8C6D2B]">Loading Categories...</p>
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="space-y-4">
            <div className="overflow-x-auto bg-white/90 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-sm">
              <table className="min-w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8E2D5] text-[#8C6D2B] font-bold uppercase tracking-widest text-[10px] bg-[#FAF8F5]">
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Thumbnail</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E2D5]">
                  {paginatedCategories.map((category) => (
                    <tr
                      key={category.id}
                      className="hover:bg-[#FFFDF9] transition-colors"
                    >
                      <td className="px-6 py-4 font-mono font-bold text-[#8C6D2B]">#{category.id}</td>
                      <td className="px-6 py-4">
                        {category.image ? (
                          <img
                            src={getImageUrl(category.image)!}
                            alt={category.name}
                            className="w-10 h-10 rounded-lg object-cover border border-[#E8E2D5] shadow-xs"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-[#FAF8F5] border border-[#E8E2D5] flex items-center justify-center text-[#9E988D] text-[10px] font-bold">
                            N/A
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 font-serif font-semibold text-[#1C1A17]">{category.name}</td>
                      <td className="px-6 py-4 text-[#5A554C] max-w-xs truncate">{category.description || "N/A"}</td>
                      <td className="px-6 py-4">
                        {Number(category.status) === 1 ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FAF8F5] border border-[#C5A059]/40 text-[#8C6D2B]">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-50 border border-rose-200 text-rose-700">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setViewCategory(category)}
                            className="p-1.5 rounded-lg border border-[#E8E2D5] text-[#1C1A17] hover:border-[#C5A059] hover:bg-[#FAF8F5] transition-all"
                            title="View Category"
                          >
                            👁
                          </button>
                          <button
                            onClick={() => {
                              setEditCategory(category);
                              setEditImageFile(null);
                              setEditImagePreview(category.image ? getImageUrl(category.image) : null);
                            }}
                            className="p-1.5 rounded-lg border border-[#E8E2D5] text-[#1C1A17] hover:border-[#C5A059] hover:bg-[#FAF8F5] transition-all"
                            title="Edit Category"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(category.id)}
                            className="p-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 transition-all"
                            title="Delete Category"
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={filteredCategories.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          </div>
        ) : (
          <div className="text-center py-16 bg-white/80 backdrop-blur-md rounded-2xl border border-[#E8E2D5]">
            <p className="text-xs text-[#5A554C]">No categories found.</p>
          </div>
        )}

        {/* View Modal */}
        {viewCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-[#FAF8F5] border border-[#E8E2D5] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-6">
              <div className="flex justify-between items-start border-b border-[#E8E2D5] pb-4">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8C6D2B]">Category Details</span>
                  <h3 className="text-xl font-serif text-[#1C1A17]">{viewCategory.name}</h3>
                </div>
                <button
                  onClick={() => setViewCategory(null)}
                  className="text-gray-400 hover:text-[#1C1A17] text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                {viewCategory.image && (
                  <div className="flex justify-center py-2">
                    <img
                      src={getImageUrl(viewCategory.image)!}
                      alt={viewCategory.name}
                      className="w-32 h-32 rounded-xl object-cover border border-[#E8E2D5] shadow-md"
                    />
                  </div>
                )}
                <div className="flex justify-between py-2 border-b border-[#E8E2D5]">
                  <span className="text-[#5A554C]">Category ID</span>
                  <span className="font-mono font-bold text-[#8C6D2B]">#{viewCategory.id}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#E8E2D5]">
                  <span className="text-[#5A554C]">Name</span>
                  <span className="font-serif font-semibold text-[#1C1A17]">{viewCategory.name}</span>
                </div>
                <div className="py-2 border-b border-[#E8E2D5]">
                  <span className="block text-[#5A554C] mb-1">Description</span>
                  <p className="text-[#1C1A17] font-medium leading-relaxed">{viewCategory.description || "No description provided."}</p>
                </div>
                <div className="flex justify-between py-2 border-b border-[#E8E2D5]">
                  <span className="text-[#5A554C]">Status</span>
                  <span className="font-bold text-[#8C6D2B]">
                    {Number(viewCategory.status) === 1 ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setViewCategory(null)}
                  className="px-5 py-2 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all"
                >
                  Close Detail
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-[#FAF8F5] border border-[#E8E2D5] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-6">
              <div className="flex justify-between items-start border-b border-[#E8E2D5] pb-4">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8C6D2B]">Edit Category</span>
                  <h3 className="text-xl font-serif text-[#1C1A17]">Category #{editCategory.id}</h3>
                </div>
                <button
                  onClick={() => {
                    setEditCategory(null);
                    setEditImageFile(null);
                    setEditImagePreview(null);
                  }}
                  className="text-gray-400 hover:text-[#1C1A17] text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleUpdate} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#8C6D2B] font-bold uppercase tracking-wider mb-1 text-[10px]">
                    Category Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editCategory.name}
                    onChange={(e) => setEditCategory({ ...editCategory, name: e.target.value })}
                    className="w-full p-3 bg-white border border-[#E8E2D5] text-[#1C1A17] rounded-xl focus:outline-none focus:border-[#1C1A17]"
                  />
                </div>

                <div>
                  <label className="block text-[#8C6D2B] font-bold uppercase tracking-wider mb-1 text-[10px]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editCategory.description || ""}
                    onChange={(e) => setEditCategory({ ...editCategory, description: e.target.value })}
                    className="w-full p-3 bg-white border border-[#E8E2D5] text-[#1C1A17] rounded-xl focus:outline-none focus:border-[#1C1A17]"
                  />
                </div>

                <div>
                  <label className="block text-[#8C6D2B] font-bold uppercase tracking-wider mb-1 text-[10px]">
                    Thumbnail Image
                  </label>
                  {editImagePreview ? (
                    <div className="flex items-center gap-3">
                      <img
                        src={editImagePreview}
                        alt="Preview"
                        className="w-16 h-16 rounded-xl object-cover border border-[#E8E2D5]"
                      />
                      <label className="px-3 py-1.5 bg-white border border-[#E8E2D5] hover:bg-[#FAF8F5] text-[10px] font-bold uppercase tracking-wider text-[#1C1A17] rounded-lg cursor-pointer transition-all">
                        Change Image
                        <input
                          type="file"
                          accept="image/png, image/jpeg, image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setEditImageFile(file);
                              setEditImagePreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </label>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center p-4 border border-dashed border-[#E8E2D5] hover:border-[#C5A059] rounded-xl bg-white cursor-pointer transition-all">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D2B]">
                        + Upload Thumbnail
                      </span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setEditImageFile(file);
                            setEditImagePreview(URL.createObjectURL(file));
                          }
                        }}
                      />
                    </label>
                  )}
                </div>

                <div>
                  <label className="block text-[#8C6D2B] font-bold uppercase tracking-wider mb-1 text-[10px]">
                    Publication Status
                  </label>
                  <select
                    value={Number(editCategory.status)}
                    onChange={(e) => setEditCategory({ ...editCategory, status: Number(e.target.value) })}
                    className="w-full p-3 bg-white border border-[#E8E2D5] text-[#1C1A17] rounded-xl focus:outline-none focus:border-[#1C1A17]"
                  >
                    <option value={1}>Active</option>
                    <option value={0}>Inactive</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E2D5]">
                  <button
                    type="button"
                    onClick={() => setEditCategory(null)}
                    className="px-4 py-2 border border-[#E8E2D5] text-[#1C1A17] hover:bg-[#FAF8F5] text-xs font-bold uppercase tracking-wider rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 bg-[#1C1A17] hover:bg-[#C5A059] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
