"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import useCategoryStore from "@/store/useCategoryStore";

import {
  ArrowRight,
  Circle,
  DatabaseArrowDown,
  Loader2,
  ImagePlus,
  Upload,
  X,
  FolderPlus,
} from "lucide-react";

import { Button } from "./ui/button";

import {
  categoryPayloadType,
  categorySchema,
} from "@/service/validation/category.validation";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";

import { Label } from "./ui/label";
import { Input } from "./ui/input";

import { useRef } from "react";
import { CategoryPayload } from "@/types/interface/category.interface";
import { toast } from "sonner";

const CategoryDialog = () => {
  const {
    categoryDialog,
    isAddLoading,
    isAddError,
    closeCategoryDialog,
    imageUrl,
    setImageUrl,
    addCategory,
  } = useCategoryStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<categoryPayloadType>({
    resolver: yupResolver(categorySchema),
    defaultValues: {
      name: "",
      desc: "",
    },
  });

  // Handle image selection
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;
    setValue("image", file);
    // Validate image type
    // Create image preview URL
    const previewUrl = URL.createObjectURL(file);
    setImageUrl(previewUrl);
  };

  // Handle form submission
  const onSubmit = async (data: categoryPayloadType) => {
    // console.log("Category Data:", data);
    const response = await addCategory(data);
    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(response.message);
      reset();
    }
  };

  // Close and reset dialog
  const handleClose = () => {
    reset();
    closeCategoryDialog();
  };

  return (
    <Dialog
      open={categoryDialog}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="w-[95%] max-w-lg overflow-hidden rounded-2xl border border-border bg-background p-0 shadow-2xl">
        {/* Header */}
        <div className="relative overflow-hidden bg-linear-to-br from-green-600 via-emerald-600 to-teal-700 px-6 py-7 text-white">
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />

          <DialogHeader className="relative space-y-2 text-left">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
              <FolderPlus size={25} />
            </div>

            <DialogTitle className="text-2xl font-bold text-white">
              Create Category
            </DialogTitle>

            <p className="text-sm text-green-50">
              Add a new category and organize your products easily.
            </p>
          </DialogHeader>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="max-h-[75vh] space-y-5 overflow-y-auto px-6 py-6"
        >
          {/* Category Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="font-semibold">
              Category Name <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <Circle
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={17}
              />

              <Input
                id="name"
                type="text"
                placeholder="e.g. Electronics"
                {...register("name")}
                className={`h-12 rounded-xl pl-10 ${
                  errors.name ? "border-red-500 focus-visible:ring-red-500" : ""
                }`}
              />
            </div>

            {errors.name && (
              <p role="alert" className="text-xs font-medium text-red-500">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="desc" className="font-semibold">
              Description <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <DatabaseArrowDown
                className="absolute left-3 top-3.5 text-muted-foreground"
                size={17}
              />

              <textarea
                id="desc"
                placeholder="Write a short description about this category..."
                {...register("desc")}
                rows={3}
                className={`flex w-full resize-none rounded-xl border border-input bg-background px-10 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-green-600 focus-visible:ring-2 focus-visible:ring-green-600/20 ${
                  errors.desc ? "border-red-500" : ""
                }`}
              />
            </div>

            {errors.desc && (
              <p role="alert" className="text-xs font-medium text-red-500">
                {errors.desc.message}
              </p>
            )}
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <Label className="font-semibold">Category Image</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />

            {imageUrl ? (
              /* Image Preview */
              <div className="relative overflow-hidden rounded-xl border border-border bg-muted/30 p-3">
                <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-lg bg-muted">
                  <img
                    src={imageUrl}
                    alt="Category preview"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <ImagePlus size={16} />
                    Image selected
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg"
                  >
                    Change Image
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20 px-4 py-8 text-center transition-all hover:border-green-500 hover:bg-green-500/5"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
                  <Upload size={23} />
                </div>

                <p className="text-sm font-semibold">
                  Click to upload category image
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  PNG, JPG, WEBP or JPEG
                </p>
              </button>
            )}
          </div>

          {/* API Error */}
          {isAddError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/30">
              {isAddError}
            </p>
          )}

          {/* Submit */}
          <div className="flex flex-row gap-2 items-center">
            <Button
              type="submit"
              disabled={isAddLoading}
              className="h-12  rounded-xl bg-green-600 text-base font-semibold text-white shadow-md transition hover:bg-green-700"
            >
              {isAddLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Category...
                </>
              ) : (
                <>
                  Create Category
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={isAddLoading}
              onClick={handleClose}
              className="h-11  rounded-xl"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CategoryDialog;
