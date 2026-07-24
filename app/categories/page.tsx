"use client";

import React from "react";
import dynamic from "next/dynamic";

// Dynamically import the fully built categories page
const CategoriesPage = dynamic(
  () => import("../pages/categories/page"),
  { ssr: false }
);

export default function CategoriesPageWrapper() {
  return <CategoriesPage />;
}
