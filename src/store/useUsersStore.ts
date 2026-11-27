import { getUserListFns, updateRoleFns } from "@/service/helper/user.function";
import { UserState } from "@/types/interface/user.interface";
import { toast } from "sonner";
import { create } from "zustand";

const useUsersStore = create<UserState>((set, get) => ({
  isLoading: false,
  isError: null,
  users: [],
  fetchUserList: async () => {
    set({ isLoading: true, isError: null });
    const response = await getUserListFns();
    if (response.success) {
      set({ isLoading: false, isError: null, users: response?.data });
    } else {
      set({ isLoading: false, isError: response.message });
    }
    return response;
  },
  roleUpdate: async ({ id, role }: { id: string; role: string }) => {
    const response = await updateRoleFns({ id, role });
    console.log("response in role update zustand", response);
    if (response.success) {
      toast.success(response.message);
      set((state) => ({
        users: state.users.map((user) =>
          user.id === id ? { ...user, role } : user,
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
export default useUsersStore;
