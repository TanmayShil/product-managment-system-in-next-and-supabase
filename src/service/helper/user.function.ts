import { supabase } from "@/lib/supbaseClient";
import { getErrorMessage } from "./global.helper";

export const getUserListFns = async () => {
  try {
    const { data: users, error: userError } = await supabase
      .from("users")
      .select("*")
      .neq("role", "admin");
    if (userError) throw userError;
    // console.log("user in user fns", users);
    return {
      success: true,
      message: "Fetched user List",
      data: users,
    };
  } catch (error: unknown) {
    // console.log("error coming register fns", error);
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

export const updateRoleFns = async ({
  //   USING (
  //     EXISTS (
  //         SELECT 1
  //         FROM public.users AS admin_user
  //         WHERE admin_user.auth_user_id = auth.uid()
  //         AND admin_user.role = 'admin'
  //     )
  // )
  //   WITH CHECK (
  //     auth_user_id IS NOT NULL
  //     AND role IN ('admin', 'vendor', 'user')
  // );
  //GRANT UPDATE ON TABLE public.users TO authenticated;
  // -run sql editor
  //Those options are PostgreSQL role attributes, not table-level permissions. You are currently looking at the database role configuration for authenticated.
  id,
  role,
}: {
  id: string;
  role: string;
}) => {
  try {
    console.log("update in user  role fns", id, role);
    const { data: usersUpdate, error: userUpdateError } = await supabase
      .from("users")
      .update({
        role: role,
      })
      .eq("id", id);
    if (userUpdateError) throw userUpdateError;
    return {
      success: true,
      message: "Role Updated Successfully!!",
      data: usersUpdate,
    };
  } catch (error: unknown) {
    // console.log("error coming register fns", error);
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};
