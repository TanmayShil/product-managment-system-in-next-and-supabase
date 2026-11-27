"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import useProductStore from "@/store/useProductStore";
import useCategoryStore from "@/store/useCategoryStore";

import { Card, CardContent, CardFooter } from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Search, Loader2, PackageOpen, ArrowUpDown, X } from "lucide-react";

const Products = () => {
  const router = useRouter();

  const { categories } = useCategoryStore();

  const {
    products,
    isLoading,
    isError,
    fetchListProducts,

    searchTerm,
    selectedCategory,
    sortOrder,

    setSearchTerm,
    setSelectedCategory,
    setSortOrder,
  } = useProductStore();

  // Initial fetch and filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListProducts();
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory, sortOrder, fetchListProducts]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortOrder("asc");
  };

  return (
    <div className="min-h-screen space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Products
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Explore products from different categories.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="h-11 pl-10"
            />
          </div>

          {/* Category */}
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="h-11 w-full">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>

              {categories
                ?.filter((category) => category.isPublished)
                .map((category) => (
                  <SelectItem key={category.id} value={category.name}>
                    {category.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>

          {/* Sorting */}
          <Select
            value={sortOrder}
            onValueChange={(value: "asc" | "desc") => setSortOrder(value)}
          >
            <SelectTrigger className="h-11 w-full">
              <ArrowUpDown className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Sort order" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="asc">Ascending (A - Z)</SelectItem>

              <SelectItem value="desc">Descending (Z - A)</SelectItem>
            </SelectContent>
          </Select>

          {/* Clear */}
          <Button
            variant="outline"
            className="h-11"
            onClick={clearFilters}
            disabled={
              !searchTerm && selectedCategory === "all" && sortOrder === "asc"
            }
          >
            <X className="mr-2 h-4 w-4" />
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Results */}
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">All Products</h2>

        <Badge variant="secondary">{products.length} Products</Badge>
      </div>

      {/* Error */}
      {isError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {isError}
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        /* Empty State */
        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center">
          <PackageOpen className="mb-3 h-10 w-10 text-muted-foreground" />

          <h3 className="font-semibold">No products found</h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Try changing your search or category.
          </p>
        </div>
      ) : (
        /* Product Grid */
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <Card
              key={product.id}
              className="group overflow-hidden gap-0 py-0 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <Badge className="absolute left-3 top-3 z-10">
                  {product.category}
                </Badge>
              </div>

              {/* Content */}
              <CardContent className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="line-clamp-1 font-semibold">{product.name}</h3>

                  <Badge variant="outline">Published</Badge>
                </div>

                <div className="flex items-center justify-between border-t pt-3">
                  <span className="text-sm text-muted-foreground">Price</span>

                  <span className="font-bold text-primary">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </span>
                </div>
              </CardContent>

              {/* Footer */}
              <CardFooter className="p-4 pt-0">
                <Button
                  className="w-full"
                  onClick={() => router.push(`/products/${product.id}`)}
                >
                  View Product
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;
