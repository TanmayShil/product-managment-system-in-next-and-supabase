import { ApiResponse } from "./global.interface";

export interface CategoryPayload {
  name: string;
  desc: string;
  image: File;
}
export interface Category extends CategoryPayload {
  isPublished: boolean;
  id: string;
  created_at: string;
  imageurl?: string | null;
}

export interface CategoryState {
  isLoading: boolean;
  isError: string | null;
  adminCategories: Category[] | null | undefined;
  categories: Category[];
  isAddLoading: boolean;
  isAddError: string | null;
  categoryDialog: boolean;
  imageUrl: string | null;
  openCategoryDialog: () => void;
  closeCategoryDialog: () => void;
  setImageUrl: (img: string) => void;
  fetchListAdminCategories: () => Promise<ApiResponse<Category[]>>;
  fetchListCategories: () => void;
  addCategory: (payload: CategoryPayload) => Promise<ApiResponse<Category[]>>;
  statusUpdate: ({
    id,
    isPublished,
  }: {
    id: string;
    isPublished: boolean;
  }) => void;
}
