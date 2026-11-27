"use client";

import ProductDialog from "@/components/ProductDialog";
import { Button } from "@/components/ui/button";
import useProductStore from "@/store/useProductStore";
import { useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Delete, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import useAuthStore from "@/store/useAuthStore";

const Products = () => {
  const { user } = useAuthStore();
  const {
    adminProducts,
    isLoading,
    openProductDialog,
    fetchListAdminProducts,
    statusUpdate,
  } = useProductStore();
  useEffect(() => {
    fetchListAdminProducts();
  }, [fetchListAdminProducts]);

  return (
    <>
      <div className="space-y-6 p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Product Management
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage Product, view Product details, and update Product.
            </p>
          </div>
          <Button onClick={openProductDialog}>Add</Button>
        </div>

        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <div className="flex flex-col gap-2 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-foreground">All Products</h2>
              <p className="text-sm text-muted-foreground">
                View and manage Products.
              </p>
            </div>

            <div className="text-sm text-muted-foreground">
              Total Products:{" "}
              <span className="font-semibold text-foreground">
                {adminProducts?.length ?? 0}
              </span>
            </div>
          </div>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="min-w-40 font-semibold"></TableHead>
                  <TableHead className="min-w-52 font-semibold">Name</TableHead>
                  <TableHead className="min-w-52 font-semibold">
                    Category
                  </TableHead>
                  <TableHead className="min-w-52 font-semibold">
                    Created By
                  </TableHead>
                  <TableHead className="min-w-52 font-semibold">Role</TableHead>
                  <TableHead className="min-w-32 font-semibold">
                    Crateted Date
                  </TableHead>
                  <TableHead className="min-w-28 text-right font-semibold">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="h-7 w-7 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">
                          Loading products...
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : adminProducts?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <p className="font-medium">No categories found</p>
                        <p className="text-sm text-muted-foreground">
                          pubslihed/unpublished will appear here.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  adminProducts?.map((product) => (
                    <TableRow
                      key={product.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <TableCell>
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {product.name}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {product.category}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {product?.creator?.name}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        <Badge
                          variant={
                            product?.creator?.role === "admin"
                              ? "default"
                              : "outline"
                          }
                          className="capitalize"
                        >
                          {product?.creator?.role || "N/A"}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        <span className="text-sm text-muted-foreground">
                          {product.created_at
                            ? new Date(product.created_at).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )
                            : "N/A"}
                        </span>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right">
                        {user?.role === "admin" && (
                          <Switch
                            checked={product.isPublished}
                            onCheckedChange={() =>
                              statusUpdate({
                                id: product.id,
                                isPublished: product.isPublished,
                              })
                            }
                          />
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Delete className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      <ProductDialog />
    </>
  );
};

export default Products;
