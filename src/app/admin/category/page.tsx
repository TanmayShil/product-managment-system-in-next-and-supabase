"use client";

import CategoryDialog from "@/components/CategoryDialog";
import { Button } from "@/components/ui/button";
import useCategoryStore from "@/store/useCategoryStore";
import { useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Delete, Loader2 } from "lucide-react";
import Image from "next/image";

const Category = () => {
  const {
    adminCategories,
    openCategoryDialog,
    fetchListAdminCategories,
    isLoading,
    statusUpdate,
  } = useCategoryStore();
  useEffect(() => {
    fetchListAdminCategories();
  }, [fetchListAdminCategories]);

  return (
    <>
      <div className="space-y-6 p-4 sm:p-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Category Management
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage category, view category details, and update category.
            </p>
          </div>
          <Button onClick={openCategoryDialog}>Add</Button>
        </div>

        {/* User Table Card */}
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          {/* Table Header */}
          <div className="flex flex-col gap-2 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-foreground">All Categories</h2>
              <p className="text-sm text-muted-foreground">
                View and manage categories.
              </p>
            </div>

            <div className="text-sm text-muted-foreground">
              Total Categories:{" "}
              <span className="font-semibold text-foreground">
                {adminCategories?.length ?? 0}
              </span>
            </div>
          </div>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="min-w-40 font-semibold"></TableHead>
                  <TableHead className="min-w-52 font-semibold">Name</TableHead>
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
                          Loading categories...
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : adminCategories?.length === 0 ? (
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
                  adminCategories?.map((category) => (
                    <TableRow
                      key={category.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <TableCell>
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg">
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {category.name}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        <span className="text-sm text-muted-foreground">
                          {category.created_at
                            ? new Date(category.created_at).toLocaleDateString(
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
                        <Switch
                          checked={category.isPublished}
                          onCheckedChange={() =>
                            statusUpdate({
                              id: category.id,
                              isPublished: category.isPublished,
                            })
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete ${category.name}`}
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
      <CategoryDialog />
    </>
  );
};

export default Category;
