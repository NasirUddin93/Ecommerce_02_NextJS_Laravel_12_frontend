"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  PackageCheck,
  Sparkles,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Star,
  ArrowUp,
  ArrowDown,
  Trash2,
  Tag,
  DollarSign,
  Box,
  Layers,
  FileText,
  Calendar,
  Barcode,
} from "lucide-react";
import { apiUrl, adminToken, safeParseJson } from "../../../../common/http";
import AdminLayout from "../../../AdminLayout";

interface Category {
  id: number;
  name: string;
}

interface Brand {
  id: number;
  name: string;
}

interface ProductImage {
  id: number;
  image_url: string;
  is_primary: boolean;
}

interface Product {
  id: number;
  category_id: string;
  brand_id: string;
  name: string;
  sku: string;
  description: string;
  base_price: number;
  stock_quantity: number;
  weight: number;
  is_seasonal: boolean;
  seasonal_start_date: string;
  seasonal_end_date: string;
  status: "active" | "inactive";
  images: ProductImage[];
}

interface ProductForm {
  category_id: string;
  brand_id: string;
  name: string;
  sku: string;
  description: string;
  base_price: number;
  stock_quantity: number;
  weight: number;
  is_seasonal: boolean;
  seasonal_start_date: string;
  seasonal_end_date: string;
  status: "active" | "inactive";
}

interface ImagePreview {
  file?: File;
  preview: string;
  id: string;
  isExisting?: boolean;
  existingId?: number;
}

export default function EditProduct() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [form, setForm] = useState<ProductForm>({
    category_id: "",
    brand_id: "",
    name: "",
    sku: "",
    description: "",
    base_price: 0,
    stock_quantity: 0,
    weight: 0,
    is_seasonal: false,
    seasonal_start_date: "",
    seasonal_end_date: "",
    status: "active",
  });

  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [imagesToDelete, setImagesToDelete] = useState<number[]>([]);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Helper function to build image preview URL
  const getImageUrl = (imageUrl: string) => {
    if (!imageUrl) return '';
    if (imageUrl.startsWith('http')) return imageUrl;
    const laravelBaseUrl = process.env.NEXT_PUBLIC_LARAVEL_URL || 'http://localhost:8000';
    if (imageUrl.startsWith('/storage/')) {
      const cleanPath = imageUrl.replace('/storage/', '');
      return `${laravelBaseUrl}/storage/${cleanPath}`;
    }
    return `${laravelBaseUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  };

  // 📌 Fetch product data, categories & brands
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        const productRes = await fetch(`${apiUrl}/products/${productId}`, {
          headers: { Authorization: `Bearer ${adminToken()}` },
        });
        
        if (!productRes.ok) {
          throw new Error('Product not found');
        }
        
        const productData = await safeParseJson(productRes);
        const product: Product = productData.data;

        setForm({
          category_id: product.category_id.toString(),
          brand_id: product.brand_id.toString(),
          name: product.name,
          sku: product.sku,
          description: product.description || "",
          base_price: product.base_price,
          stock_quantity: product.stock_quantity,
          weight: product.weight || 0,
          is_seasonal: Boolean(product.is_seasonal),
          seasonal_start_date: product.seasonal_start_date || "",
          seasonal_end_date: product.seasonal_end_date || "",
          status: product.status,
        });

        const sortedImages = [...(product.images || [])].sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0));

        const existingImagePreviews: ImagePreview[] = sortedImages.map(img => ({
          preview: getImageUrl(img.image_url),
          id: `existing-${img.id}`,
          isExisting: true,
          existingId: img.id
        }));
        setImagePreviews(existingImagePreviews);

        const catRes = await fetch(`${apiUrl}/categories`, {
          headers: { Authorization: `Bearer ${adminToken()}` },
        });
        const catData = await safeParseJson(catRes);
        setCategories(catData.data || catData);

        const brandRes = await fetch(`${apiUrl}/brands`, {
          headers: { Authorization: `Bearer ${adminToken()}` },
        });
        const brandData = await safeParseJson(brandRes);
        setBrands(brandData.data || brandData);

      } catch (error) {
        console.error("Error fetching data:", error);
        setNotification({ type: "error", message: "Failed to load product details." });
        setTimeout(() => router.push('/admin/products'), 2000);
      } finally {
        setIsLoading(false);
      }
    };

    if (productId) {
      fetchData();
    }
  }, [productId, router]);

  // 📌 Clean up object URLs when component unmounts
  useEffect(() => {
    return () => {
      imagePreviews.forEach((image) => {
        if (!image.isExisting) {
          URL.revokeObjectURL(image.preview);
        }
      });
    };
  }, [imagePreviews]);

  // 📌 Handle input change
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    const key = name as keyof ProductForm;

    if (type === "checkbox") {
      const target = e.target as HTMLInputElement;
      setForm({ ...form, [key]: target.checked });
    } else if (type === "number") {
      setForm({ ...form, [key]: value === "" ? 0 : Number(value) });
    } else {
      setForm({ ...form, [key]: value });
    }
  };

  // 📌 Handle image uploads with preview
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      const newPreviews: ImagePreview[] = newFiles.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        id: Math.random().toString(36).substr(2, 9),
        isExisting: false,
      }));

      setImagePreviews((prev) => [...prev, ...newPreviews]);
    }
    e.target.value = "";
  };

  // 📌 Remove image from preview
  const removeImage = (id: string, isExisting?: boolean, existingId?: number) => {
    if (isExisting && existingId) {
      setImagesToDelete((prev) => [...prev, existingId]);
    }
    
    setImagePreviews((prev) => {
      const imageToRemove = prev.find((img) => img.id === id);
      if (imageToRemove && !imageToRemove.isExisting) {
        URL.revokeObjectURL(imageToRemove.preview);
      }
      return prev.filter((img) => img.id !== id);
    });
  };

  // 📌 Move image up in the list
  const moveImageUp = (index: number) => {
    if (index === 0) return;
    setImagePreviews((prev) => {
      const newPreviews = [...prev];
      [newPreviews[index - 1], newPreviews[index]] = [
        newPreviews[index],
        newPreviews[index - 1],
      ];
      return newPreviews;
    });
  };

  // 📌 Move image down in the list
  const moveImageDown = (index: number) => {
    if (index === imagePreviews.length - 1) return;
    setImagePreviews((prev) => {
      const newPreviews = [...prev];
      [newPreviews[index], newPreviews[index + 1]] = [
        newPreviews[index + 1],
        newPreviews[index],
      ];
      return newPreviews;
    });
  };

  // 📌 Set image as primary (first in list)
  const setAsPrimary = (index: number) => {
    if (index === 0) return;
    setImagePreviews((prev) => {
      const newPreviews = [...prev];
      const [movedImage] = newPreviews.splice(index, 1);
      newPreviews.unshift(movedImage);
      return newPreviews;
    });
  };

  // 📌 Submit product update
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setNotification(null);

    try {
      const formData = new FormData();

      formData.append('_method', 'PUT');
      formData.append('category_id', form.category_id);
      formData.append('brand_id', form.brand_id);
      formData.append('name', form.name);
      formData.append('sku', form.sku);
      formData.append('description', form.description);
      formData.append('base_price', form.base_price.toString());
      formData.append('stock_quantity', form.stock_quantity.toString());
      formData.append('weight', form.weight.toString());
      formData.append('is_seasonal', form.is_seasonal ? '1' : '0');
      formData.append('status', form.status);
      
      if (form.is_seasonal) {
        if (form.seasonal_start_date) {
          formData.append('seasonal_start_date', form.seasonal_start_date);
        }
        if (form.seasonal_end_date) {
          formData.append('seasonal_end_date', form.seasonal_end_date);
        }
      }
      
      const primaryImage = imagePreviews[0];
      if (primaryImage && primaryImage.isExisting && primaryImage.existingId) {
        formData.append('primary_image_id', primaryImage.existingId.toString());
      }

      const newImages = imagePreviews.filter(img => !img.isExisting);
      newImages.forEach((imagePreview) => {
        if (imagePreview.file) {
          formData.append('images[]', imagePreview.file);
        }
      });

      imagesToDelete.forEach(id => {
        formData.append('images_to_delete[]', id.toString());
      });

      const res = await fetch(`${apiUrl}/products/${productId}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${adminToken()}`,
          "Accept": "application/json",
        },
        body: formData,
      });

      const responseData = await safeParseJson(res);
      
      if (!res.ok) {
        setNotification({
          type: "error",
          message: typeof responseData.message === "string"
            ? responseData.message
            : JSON.stringify(responseData.errors || "Failed to update product"),
        });
        return;
      }

      setNotification({
        type: "success",
        message: "Product artifact updated successfully!",
      });

      setTimeout(() => {
        router.push('/admin/products');
      }, 1500);
      
    } catch (err) {
      console.error("Error updating product:", err);
      setNotification({
        type: "error",
        message: "Network error: Failed to connect to server.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="p-6 sm:p-10 max-w-5xl mx-auto flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-10 h-10 border-4 border-[#C5A059] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-sm font-serif text-[#6E685E]">Loading artifact specifications...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout> 
      <div className="p-6 sm:p-10 max-w-5xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8C6D2B] hover:text-[#1C1A17] transition-colors mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Product Inventory
            </Link>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1C1A17] tracking-tight">
              Edit Product
            </h1>
            <p className="text-xs text-[#6E685E] font-light mt-1">
              Modify catalog specifications and manage media assets for this product artifact.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#D4AF37]/30 shadow-sm text-xs font-bold uppercase tracking-wider text-[#8C6D2B] self-start sm:self-auto">
            <PackageCheck className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>ID #{productId}</span>
          </div>
        </div>

        {/* Notification Banner */}
        {notification && (
          <div
            className={`p-4 rounded-xl border text-sm font-medium flex items-center gap-3 transition-all shadow-sm ${
              notification.type === "success"
                ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                : "bg-rose-50 text-rose-900 border-rose-200"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        {/* Main Form Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#E8E2D5] shadow-xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left Column - Product Details */}
            <div className="space-y-5">
              <h2 className="text-sm font-serif font-bold text-[#1C1A17] uppercase tracking-wider pb-2 border-b border-[#E8E2D5] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#8C6D2B]" /> Product Attributes
              </h2>

              {/* Category Dropdown */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#8C6D2B]" /> Category <span className="text-rose-500">*</span>
                </label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-3 text-sm text-[#1C1A17] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-medium"
                  required
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Brand Dropdown */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#8C6D2B]" /> Brand <span className="text-rose-500">*</span>
                </label>
                <select
                  name="brand_id"
                  value={form.brand_id}
                  onChange={handleChange}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-3 text-sm text-[#1C1A17] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-medium"
                  required
                >
                  <option value="">-- Select Brand --</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#8C6D2B]" /> Product Name <span className="text-rose-500">*</span>
                </label>
                <input 
                  name="name" 
                  placeholder="e.g. Lumina Chronograph Special Edition" 
                  value={form.name} 
                  onChange={handleChange} 
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-3 text-sm text-[#1C1A17] placeholder:text-[#9E978C] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-medium" 
                  required 
                />
              </div>
              
              {/* SKU */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2 flex items-center gap-1.5">
                  <Barcode className="w-3.5 h-3.5 text-[#8C6D2B]" /> SKU (Stock Keeping Unit) <span className="text-rose-500">*</span>
                </label>
                <input 
                  name="sku" 
                  placeholder="e.g. GLBX-SKU-001" 
                  value={form.sku} 
                  onChange={handleChange} 
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-3 text-sm text-[#1C1A17] placeholder:text-[#9E978C] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-mono font-medium" 
                  required 
                />
              </div>
              
              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#8C6D2B]" /> Description
                </label>
                <textarea 
                  name="description" 
                  placeholder="Detail the craftsmanship, specifications, and aesthetic features..." 
                  value={form.description} 
                  onChange={handleChange} 
                  rows={4}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl p-4 text-sm text-[#1C1A17] placeholder:text-[#9E978C] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-medium resize-y" 
                />
              </div>
              
              {/* Pricing & Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-[#8C6D2B]" /> Base Price (৳) <span className="text-rose-500">*</span>
                  </label>
                  <input 
                    type="number" 
                    name="base_price" 
                    placeholder="0.00" 
                    value={form.base_price} 
                    onChange={handleChange} 
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-3 text-sm text-[#1C1A17] placeholder:text-[#9E978C] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-medium" 
                    step="0.01"
                    min="0"
                    required 
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2 flex items-center gap-1.5">
                    <Box className="w-3.5 h-3.5 text-[#8C6D2B]" /> Stock Quantity <span className="text-rose-500">*</span>
                  </label>
                  <input 
                    type="number" 
                    name="stock_quantity" 
                    placeholder="0" 
                    value={form.stock_quantity} 
                    onChange={handleChange} 
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-3 text-sm text-[#1C1A17] placeholder:text-[#9E978C] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-medium" 
                    min="0"
                    required 
                  />
                </div>
              </div>
              
              {/* Weight */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2 flex items-center gap-1.5">
                  <Box className="w-3.5 h-3.5 text-[#8C6D2B]" /> Weight (kg)
                </label>
                <input 
                  type="number" 
                  name="weight" 
                  placeholder="0.00" 
                  value={form.weight} 
                  onChange={handleChange} 
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-3 text-sm text-[#1C1A17] placeholder:text-[#9E978C] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-medium" 
                  step="0.01" 
                  min="0"
                />
              </div>

              {/* Seasonal Curation Switch */}
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-3">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="is_seasonal"
                    checked={form.is_seasonal}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#8C6D2B] rounded border-[#E8E2D5] focus:ring-[#C5A059]"
                  />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1C1A17] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" /> Seasonal Curation?
                    </span>
                    <p className="text-[11px] text-[#6E685E] font-light">Highlight artifact during specific active periods</p>
                  </div>
                </label>

                {form.is_seasonal && (
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E8E2D5]">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E685E] mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#8C6D2B]" /> Start Date
                      </label>
                      <input
                        type="date"
                        name="seasonal_start_date"
                        value={form.seasonal_start_date}
                        onChange={handleChange}
                        className="w-full bg-white border border-[#E8E2D5] rounded-lg px-3 py-2 text-xs text-[#1C1A17] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E685E] mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#8C6D2B]" /> End Date
                      </label>
                      <input
                        type="date"
                        name="seasonal_end_date"
                        value={form.seasonal_end_date}
                        onChange={handleChange}
                        className="w-full bg-white border border-[#E8E2D5] rounded-lg px-3 py-2 text-xs text-[#1C1A17] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2">
                  Visibility Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-3 text-sm text-[#1C1A17] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition-all font-medium"
                >
                  <option value="active">Active (Visible in Catalog)</option>
                  <option value="inactive">Inactive (Hidden)</option>
                </select>
              </div>
            </div>

            {/* Right Column - Image Management */}
            <div className="space-y-5">
              <h2 className="text-sm font-serif font-bold text-[#1C1A17] uppercase tracking-wider pb-2 border-b border-[#E8E2D5] flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-[#8C6D2B]" /> Media Gallery & Order
              </h2>

              {/* Upload Drop Zone */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1A17] mb-2">
                  Upload Product Imagery
                </label>
                <div className="relative border-2 border-dashed border-[#D4AF37]/40 hover:border-[#C5A059] bg-[#FAF8F5] hover:bg-[#F7F4EE] transition-all rounded-xl p-6 text-center cursor-pointer group">
                  <input 
                    type="file" 
                    multiple 
                    onChange={handleImageChange} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                    accept="image/jpg,image/jpeg,image/png,image/webp"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-white border border-[#E8E2D5] flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <UploadCloud className="w-5 h-5 text-[#8C6D2B]" />
                    </div>
                    <p className="text-xs font-bold text-[#1C1A17] tracking-wide">
                      Click to upload or drag files here
                    </p>
                    <p className="text-[11px] text-[#6E685E] font-light">
                      Supports JPG, PNG, WEBP. The first image will serve as primary showcase image.
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="border border-[#E8E2D5] rounded-xl p-4 bg-[#FAF8F5] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1A17] flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-[#C5A059]" /> Gallery Assets ({imagePreviews.length})
                    </h3>
                    <span className="text-[11px] text-[#8C6D2B] font-semibold">
                      ⭐ Top slot = Primary Display
                    </span>
                  </div>
                  
                  <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                    {imagePreviews.map((image, index) => (
                      <div 
                        key={image.id} 
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                          index === 0 
                            ? 'border-[#C5A059] bg-white shadow-md ring-1 ring-[#C5A059]/30' 
                            : 'border-[#E8E2D5] bg-white hover:border-[#D4AF37]/50'
                        }`}
                      >
                        {/* Thumbnail */}
                        <div className="relative flex-shrink-0 w-16 h-16 border border-[#E8E2D5] rounded-lg overflow-hidden bg-[#FAF8F5]">
                          <img 
                            src={image.preview} 
                            alt={`Preview ${index + 1}`} 
                            className="w-full h-full object-cover"
                          />
                          {index === 0 && (
                            <span className="absolute top-1 left-1 bg-[#1C1A17] text-[#D4AF37] text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                              Primary
                            </span>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[#1C1A17] truncate">
                            {image.file ? image.file.name : `Catalog Image #${index + 1}`}
                          </p>
                          <p className="text-[11px] text-[#6E685E] font-light">
                            {image.isExisting ? "Existing server asset" : `${((image.file?.size || 0) / 1024).toFixed(1)} KB`}
                          </p>
                          <div className="flex gap-1.5 mt-1">
                            {index === 0 ? (
                              <span className="inline-block px-2 py-0.5 text-[10px] bg-[#D4AF37]/15 text-[#8C6D2B] font-bold rounded-md">
                                Showcase Primary
                              </span>
                            ) : (
                              <span className="inline-block px-2 py-0.5 text-[10px] bg-[#E8E2D5]/50 text-[#6E685E] font-medium rounded-md">
                                Gallery Slide
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Controls */}
                        <div className="flex flex-col gap-1.5">
                          {index !== 0 && (
                            <button
                              type="button"
                              onClick={() => setAsPrimary(index)}
                              className="px-2 py-1 text-[11px] font-semibold bg-[#FAF8F5] hover:bg-[#F2ECE1] border border-[#E8E2D5] text-[#8C6D2B] rounded-lg transition-colors flex items-center justify-center gap-1"
                              title="Make showcase primary image"
                            >
                              <Star className="w-3 h-3 text-[#C5A059]" /> Primary
                            </button>
                          )}

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveImageUp(index)}
                              disabled={index === 0}
                              className="p-1 text-xs bg-[#FAF8F5] hover:bg-[#F2ECE1] border border-[#E8E2D5] text-[#1C1A17] rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Move position up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveImageDown(index)}
                              disabled={index === imagePreviews.length - 1}
                              className="p-1 text-xs bg-[#FAF8F5] hover:bg-[#F2ECE1] border border-[#E8E2D5] text-[#1C1A17] rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Move position down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeImage(image.id, image.isExisting, image.existingId)}
                              className="p-1 text-xs bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded-lg transition-colors ml-auto"
                              title="Remove image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#1C1A17] hover:bg-[#332F2A] text-white py-3.5 px-6 rounded-xl font-bold text-sm tracking-wider uppercase transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Updating Artifact...</span>
                    </>
                  ) : (
                    <>
                      <PackageCheck className="w-4 h-4 text-[#D4AF37]" />
                      <span>Update Product</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </form>
        </div>
      </div>
    </AdminLayout>
  );
}