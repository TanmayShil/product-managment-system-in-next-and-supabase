import { setCookie, deleteCookie } from "cookies-next";

import { supabase } from "@/lib/supbaseClient";
import {
  LoginPayload,
  RegisterPayload,
} from "@/types/interface/auth.interface";
import { getErrorMessage } from "./global.helper";

export const registerUserFns = async (data: RegisterPayload) => {
  try {
    // console.log("data comming in register fns", data);
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });
    // console.log("authError", authError)
    if (authError) throw authError;
    console.log("authdata", authData);
    const userId = authData.user?.id;
    const { data: authResponse, error: authResponseError } = await supabase
      .from("users")
      .insert({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role: "user",
        auth_user_id: userId,
      });
    if (authResponseError) throw authResponseError;
    console.log("response in register fns", authResponse);
    return {
      success: true,
      message: "Register Successfully",
      data: authResponse,
    };
  } catch (error: unknown) {
    // console.log("error coming register fns", error);
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

export const loginUserFns = async (data: LoginPayload) => {
  try {
    console.log("data comming in login fns", data);
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
    console.log("auth data", authData);

    if (authError) throw authError;
    if (!authData.user) throw new Error("Login failed");

    /* 2. Fetch user details from registrations table */
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("auth_user_id", authData.user.id)
      .single();

    console.log("profile", profile);

    if (profileError) throw profileError;
    setCookie("token", authData?.session?.access_token, {
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    setCookie("role", profile.role, {
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    setCookie("user", JSON.stringify(profile), {
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return {
      success: true,
      message: "Login Successfully",
      data: {
        token: authData?.session?.access_token,
        user: profile,
      },
    };
  } catch (error: unknown) {
    // console.log("error coming register fns", error);
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

export const logoutUserFns = async () => {
  try {
    await supabase.auth.signOut();
    deleteCookie("token");
    deleteCookie("role");
    deleteCookie("user");
    return {
      success: true,
      message: "Logout Successfully",
    };
  } catch (error: unknown) {
    // console.log("error coming register fns", error);
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};
