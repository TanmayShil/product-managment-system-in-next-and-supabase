import React, { useEffect } from "react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  ProductPayloadType,
  productSchema,
} from "@/service/validation/product.validation";

import { Label } from "./ui/label";

import {
  CassetteTapeIcon,
  Circle,
  IndianRupee,
  Loader2,
  Plus,
  ImagePlus,
  X,
  Upload,
} from "lucide-react";

import { Input } from "./ui/input";
import { Button } from "./ui/button";
import useProductStore from "@/store/useProductStore";
import useCategoryStore from "@/store/useCategoryStore";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const ProductDialog = () => {
  const { categories, fetchListCategories } = useCategoryStore();
  useEffect(() => {
    fetchListCategories();
  }, [fetchListCategories]);

  const {
    productDialog,
    isAddError,
    isAddLoading,
    imageUrl,
    isEditMode,
    closeProductDialog,
    setImageUrl,
    addProduct,
  } = useProductStore();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductPayloadType>({
    resolver: yupResolver(productSchema),
    defaultValues: {
      name: "",
      category: "",
      price: "",
    },
  });

  //for Edit purpose
  useEffect(() => {
    if (isEditMode) {
      reset({
        name: isEditMode.name,
        category: isEditMode.category,
        price: isEditMode.price,
      });
    } else {
      reset({});
    }
  }, [isEditMode, reset]);

  // Image preview URL cleanup
  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  // Image selection handler
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setImageUrl(previewUrl);
    setValue("imageurl", file as File);
  };

  // Remove image handler
  const handleRemoveImage = () => {
    setImageUrl(null);
    const fileInput = document.getElementById(
      "product-image",
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  // Form submit handler
  const onSubmit = async (data: ProductPayloadType) => {
    // console.log("data", data);
    const response = await addProduct(data);
    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(response.message);
      reset();
    }
  };

  // Dialog close handler
  const handleDialogChange = (open: boolean) => {
    if (!open) {
      closeProductDialog();
      reset();
    }
  };

  return (
    <Dialog open={productDialog} onOpenChange={handleDialogChange}>
      <DialogContent className="w-[95%] max-w-md overflow-hidden rounded-2xl border-border bg-background p-0 shadow-2xl">
        <div className="bg-linear-to-br from-green-600 to-emerald-700 px-6 py-8 text-white">
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="text-2xl font-bold text-white">
              {isEditMode ? "Edit" : "Add"} Product
            </DialogTitle>
            <p className="text-sm text-green-100">
              Enter product information and upload an image.
            </p>
          </DialogHeader>
        </div>

        <div className="px-6 py-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Product Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>

              <div className="relative">
                <Circle
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <Input
                  id="name"
                  placeholder="Enter product name"
                  autoComplete="off"
                  {...register("name")}
                  className="h-11 rounded-xl pl-10"
                />
              </div>

              {errors.name && (
                <p className="text-xs font-medium text-red-500">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Category */}
            {/* Category Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>

              <div className="relative">
                <CassetteTapeIcon
                  size={18}
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
                />

                <Select
                  value={watch("category")}
                  onValueChange={(value) =>
                    setValue("category", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                >
                  <SelectTrigger className="h-11 w-full rounded-xl pl-10">
                    <SelectValue placeholder="Select product category" />
                  </SelectTrigger>

                  <SelectContent>
                    {categories
                      ?.filter((category) => category.isPublished)
                      .map((category) => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {errors.category && (
                <p className="text-xs font-medium text-red-500">
                  {errors.category.message}
                </p>
              )}
            </div>

            {/* Price */}
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>

              <div className="relative">
                <IndianRupee
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter product price"
                  {...register("price")}
                  className="h-11 rounded-xl pl-10"
                />
              </div>

              {errors.price && (
                <p className="text-xs font-medium text-red-500">
                  {errors.price.message}
                </p>
              )}
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <Label htmlFor="product-image">Product Image</Label>

              {imageUrl ? (
                // Image Preview
                <div className="relative overflow-hidden rounded-xl border border-border">
                  <img
                    src={imageUrl}
                    alt="Product preview"
                    className="h-48 w-full bg-muted/30 object-contain"
                  />

                  {/* Remove Image */}
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    onClick={handleRemoveImage}
                    className="absolute right-2 top-2 h-8 w-8 rounded-full"
                  >
                    <X size={16} />
                  </Button>
                </div>
              ) : (
                // Upload Section
                <label
                  htmlFor="product-image"
                  className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/20 px-4 py-8 transition hover:border-green-500 hover:bg-green-50/50 dark:hover:bg-green-950/20"
                >
                  <div className="rounded-full bg-green-100 p-3 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                    <ImagePlus size={25} />
                  </div>

                  <div className="text-center">
                    <p className="text-sm font-semibold">
                      Click to upload product image
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      PNG, JPG, WEBP (Max 5MB)
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-medium text-green-600">
                    <Upload size={14} />
                    Choose Image
                  </div>
                </label>
              )}

              <input
                id="product-image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />

              {errors.imageurl && (
                <p className="text-xs font-medium text-red-500">
                  {errors.imageurl.message}
                </p>
              )}
            </div>

            {/* API Error */}
            {isAddError && (
              <p className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-600 dark:bg-red-950/30">
                {isAddError}
              </p>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isAddLoading}
              className="h-11 w-full rounded-xl bg-green-600 font-semibold text-white hover:bg-green-700"
            >
              {isAddLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  loading...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-5 w-5" />
                  {isEditMode ? "Update Product" : " Create Product"}
                </>
              )}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDialog;
