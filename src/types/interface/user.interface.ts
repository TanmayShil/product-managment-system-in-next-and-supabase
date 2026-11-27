export interface User {
  auth_user_id: string;
  created_at: string;
  email: string;
  id: string;
  name: string;
  password: string;
  phone: string;
  role: string;
}

export interface UserState {
  isLoading: boolean;
  isError: string | null;
  users: User[];
  fetchUserList: () => void;
  roleUpdate: ({id, role}: {id: string, role: string})=>void;
}
