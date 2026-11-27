import { ProductPayloadType } from "@/service/validation/product.validation";
import { ApiResponse } from "./global.interface";

export interface Product {
  id: string;
  name: string;
  price: string;
  category: string;
  image: string;
  isPublished: boolean;
  auth_user_id: string;
  userName: string;
  userEmail: string;
  created_at: string;
  creator: {
    id: string;
    name: string;
    role: string;
    email: string;
    auth_user_id: string;
  };
}

export interface ProductPayload {
  name: string;
  price: string;
  category: string;
  imageurl: File | null;
}

export interface ProductFilterParams {
  search?: string;
  category?: string;
  sortOrder?: "asc" | "desc";
}

export interface ProductState {
  isLoading: boolean;
  isError: string | null;
  adminProducts: Product[] | null | undefined;
  products: Product[];
  productDialog: boolean;
  imageUrl: string | null;
  isAddLoading: boolean;
  isAddError: string | null;
  isEditMode: Product | null;
  openProductDialog: () => void;
  closeProductDialog: () => void;
  setImageUrl: (img: string | null) => void;

  // Filters
  searchTerm: string;
  selectedCategory: string;
  sortOrder: "asc" | "desc";

  setSearchTerm: (value: string) => void;
  setSelectedCategory: (value: string) => void;
  setSortOrder: (value: "asc" | "desc") => void;

  fetchListAdminProducts: () => Promise<ApiResponse<Product[]>>;
  fetchListProducts: () => void;
  addProduct: (payload: ProductPayloadType) => Promise<ApiResponse<Product>>;
  setEditProduct: (product: Product | null) => void;
  statusUpdate: ({
    id,
    isPublished,
  }: {
    id: string;
    isPublished: boolean;
  }) => void;
}
