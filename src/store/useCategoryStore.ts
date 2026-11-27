import {
  createCategoryFns,
  getAdminCategoryListFns,
  getCategoryListFns,
  updateCategoryStatusFns,
} from "@/service/helper/category.function";
import { categoryPayloadType } from "@/service/validation/category.validation";
import { CategoryState } from "@/types/interface/category.interface";
import { toast } from "sonner";
import { create } from "zustand";

const useCategoryStore = create<CategoryState>((set, get) => ({
  isLoading: false,
  isError: null,
  adminCategories: [],
  categories: [],
  isAddLoading: false,
  isAddError: null,
  categoryDialog: false,
  imageUrl: null,
  openCategoryDialog: () => {
    set({ categoryDialog: true, imageUrl: null });
  },
  closeCategoryDialog: () => {
    set({ categoryDialog: false, imageUrl: null });
  },
  setImageUrl: (img: string) => {
    set({ imageUrl: img });
  },
  fetchListAdminCategories: async () => {
    set({ isLoading: true, isError: null });
    const response = await getAdminCategoryListFns();
    if (response.success) {
      set({
        isLoading: false,
        isError: null,
        adminCategories: response.data,
      });
    } else {
      set({ isLoading: false, isError: response.message });
    }
    return response;
  },
  fetchListCategories: async () => {
    set({ isLoading: true, isError: null });
    const response = await getCategoryListFns();
    if (response.success) {
      set({
        isLoading: false,
        isError: null,
        categories: response.data,
      });
    } else {
      set({ isLoading: false, isError: response.message });
    }
  },
  addCategory: async (payload: categoryPayloadType) => {
    set({ isAddLoading: true, isAddError: null });
    const response = await createCategoryFns(payload);
    const categoriesResponse = await get().fetchListAdminCategories();
    if (response.success) {
      set({
        adminCategories: categoriesResponse?.data,
        isAddLoading: false,
        isAddError: null,
        categoryDialog: false,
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
    const response = await updateCategoryStatusFns({ id, isPublished });
    console.log("response in role update zustand", response);
    if (response.success) {
      toast.success(response.message);
      set((state) => ({
        adminCategories: state?.adminCategories?.map((category) =>
          category.id === id
            ? { ...category, isPublished: !isPublished }
            : category,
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

export default useCategoryStore;
