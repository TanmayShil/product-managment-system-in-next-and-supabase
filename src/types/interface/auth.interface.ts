import { CookieValueTypes } from "cookies-next";
import { ApiResponse } from "./global.interface";

export interface User {
  $id: string;
  name: string;
  phone: string;
  email: string;
  password: string;
  role: string;
}

export interface AuthState {
  isLoading: boolean;
  isError: string | null;
  authMode: "login" | "register";
  authDialog: boolean;
  showLoginPassword: boolean;
  showRegisterPassword: boolean;
  showConfirmPassword: boolean;
  role: string | Promise<CookieValueTypes> | null;
  token: string | Promise<CookieValueTypes> | null;
  user: User | null;
  openAuthDialog: () => void;
  closeAuthDialog: () => void;
  changeAuthMode: (mode: "login" | "register") => void;
  toggleLoginPassword: () => void;
  toggleRegisterPassword: () => void;
  toggleConfirmPassword: () => void;
  userRegister: (data: RegisterPayload) => Promise<ApiResponse<User>>;
  userLogin: (
    data: LoginPayload,
  ) => Promise<ApiResponse<{ token: string; user: User }>>;
  userLogout: () => Promise<ApiResponse<null>>;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
  phone: string;
  confirmPassword: string;
}
