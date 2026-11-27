import {
  createProductFns,
  getAdminProductsFns,
  getProductsFns,
  updateProductStatusFns,
} from "@/service/helper/product.function";
import { ProductPayloadType } from "@/service/validation/product.validation";
import { Product, ProductState } from "@/types/interface/product.interface";
import { toast } from "sonner";
import { create } from "zustand";

const useProductStore = create<ProductState>((set, get) => ({
  isLoading: false,
  isError: null,
  adminProducts: [],
  products: [],
  isAddLoading: false,
  isAddError: null,
  productDialog: false,
  imageUrl: null,
  isEditMode: null,
  setEditProduct: (product: Product | null) => {
    set({ isEditMode: product });
  },
  openProductDialog: () => {
    set({ productDialog: true, imageUrl: null });
  },
  closeProductDialog: () => {
    set({ productDialog: false, imageUrl: null });
  },
  setImageUrl: (img: string | null) => {
    set({ imageUrl: img });
  },

  // Filter states
  searchTerm: "",
  selectedCategory: "all",
  sortOrder: "asc",

  // Filter actions
  setSearchTerm: (value) => {
    set({ searchTerm: value });
  },

  setSelectedCategory: (value) => {
    set({ selectedCategory: value });
  },

  setSortOrder: (value) => {
    set({ sortOrder: value });
  },

  fetchListAdminProducts: async () => {
    set({ isLoading: true, isError: null });
    const response = await getAdminProductsFns();
    if (response.success) {
      set({
        isLoading: false,
        isError: null,
        adminProducts: response.data,
      });
    } else {
      set({ isLoading: false, isError: response.message });
    }
    return response;
  },

  // fetchListProducts: async () => {
  //   set({ isLoading: true, isError: null });
  //   const response = await getProductsFns();
  //   if (response.success) {
  //     set({
  //       isLoading: false,
  //       isError: null,
  //       products: response.data,
  //     });
  //   } else {
  //     set({ isLoading: false, isError: response.message });
  //   }
  // },

  // Fetch products with Supabase filters
  fetchListProducts: async () => {
    set({ isLoading: true, isError: null });

    const { searchTerm, selectedCategory, sortOrder } = get();

    const response = await getProductsFns({
      search: searchTerm,
      category: selectedCategory,
      sortOrder,
    });

    if (response.success) {
      set({
        isLoading: false,
        isError: null,
        products: response.data,
      });
    } else {
      set({
        isLoading: false,
        isError: response.message,
      });
    }
  },

  addProduct: async (payload: ProductPayloadType) => {
    set({ isAddLoading: true, isAddError: null });
    const response = await createProductFns(payload);
    const productResponse = await get().fetchListAdminProducts();
    if (response.success) {
      set({
        adminProducts: productResponse?.data,
        isAddLoading: false,
        isAddError: null,
        productDialog: false,
        imageUrl: null,
      });
    } else {
      set({ isAddLoading: false, isAddError: response.message });
    }
    return response;
  },
  statusUpdate: async ({
    id,
    isPublished,
  }: {
    id: string;
    isPublished: boolean;
  }) => {
    const response = await updateProductStatusFns({ id, isPublished });
    console.log("response in role update zustand", response);
    if (response.success) {
      toast.success(response.message);
      set((state) => ({
        adminProducts: state?.adminProducts?.map((product) =>
          product.id === id
            ? { ...product, isPublished: !isPublished }
            : product,
        ),
        isLoading: false,
        isError: null,
      }));
    } else {
      toast.error(response.message);
      set({ isLoading: false });
    }
    return response;
  },
}));

export default useProductStore;
