import {
  loginUserFns,
  logoutUserFns,
  registerUserFns,
} from "@/service/helper/auth.function";
import {
  AuthState,
  LoginPayload,
  RegisterPayload,
} from "@/types/interface/auth.interface";
import { getCookie } from "cookies-next/client";
import { create } from "zustand";

const useAuthStore = create<AuthState>((set, get) => ({
  isLoading: false,
  isError: null,
  authMode: "login",
  authDialog: false,
  showLoginPassword: false,
  showRegisterPassword: false,
  showConfirmPassword: false,
  role: (getCookie("role") as string) || null,
  token: (getCookie("token") as string) || null,
  user: getCookie("user") ? JSON.parse(getCookie("user") as string) : null,
  openAuthDialog: () => {
    // console.log("open auth dialog")
    set({ authDialog: true });
  },
  closeAuthDialog: () => {
    set({ authDialog: false, authMode: "login" });
  },
  changeAuthMode: (mode: "login" | "register") => {
    // console.log("mode---", mode);
    set({ authMode: mode });
  },
  toggleLoginPassword: () => {
    set({ showLoginPassword: !get().showLoginPassword });
  },
  toggleRegisterPassword: () => {
    set({ showRegisterPassword: !get().showRegisterPassword });
  },
  toggleConfirmPassword: () => {
    set({ showConfirmPassword: !get().showConfirmPassword });
  },
  userRegister: async (data: RegisterPayload) => {
    // console.log("data coming zustand", data);
    set({ isLoading: true, isError: null });
    const response = await registerUserFns(data);
    if (response.success) {
      set({ isLoading: false, isError: null, authMode: "login" });
    } else {
      set({ isLoading: false, isError: response.message });
    }
    return response;
  },
  userLogin: async (data: LoginPayload) => {
    // console.log("data coming zustand", data);
    set({ isLoading: true, isError: null });
    const response = await loginUserFns(data);
    if (response.success) {
      set({
        isLoading: false,
        isError: null,
        token: response?.data?.token,
        user: response.data?.user,
        role: response?.data?.user.role,
        authDialog: false,
      });
    } else {
      set({ isLoading: false, isError: response.message });
    }
    return response;
  },

  userLogout: async () => {
    const response = await logoutUserFns();
    if (response.success) {
      set({
        isLoading: false,
        isError: null,
        token: null,
        user: null,
        role: null,
      });
    } else {
      set({ isLoading: false, isError: response.message });
    }
    return response;
  },
}));

export default useAuthStore;
