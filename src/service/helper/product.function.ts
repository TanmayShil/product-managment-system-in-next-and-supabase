import { supabase } from "@/lib/supbaseClient";
import { ProductPayloadType } from "../validation/product.validation";
import { getErrorMessage } from "./global.helper";
import { ProductFilterParams } from "@/types/interface/product.interface";

// auth_user_id = auth.uid()
// AND EXISTS (
//   SELECT 1
//   FROM public.users AS u
//   WHERE u.auth_user_id = auth.uid()
//     AND u.role IN ('admin', 'vendor')
// GRANT INSERT ON TABLE public.products TO authenticated;

export const createProductFns = async (data: ProductPayloadType) => {
  try {
    const { data: authData } = await supabase.auth.getUser();
    let imageUrl = null;
    if (data.imageurl) {
      //image  handle
      const ext = data?.imageurl?.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("product-image")
        .upload(fileName, data?.imageurl as File);

      if (uploadError) throw uploadError;

      const { data: imageData } = supabase.storage
        .from("product-image")
        .getPublicUrl(fileName);
      imageUrl = imageData.publicUrl;
    }
    const { data: productResponse, error: productResponseError } =
      await supabase.from("products").insert({
        name: data.name,
        category: data.category,
        price: data.price,
        isPublished: false,
        image: imageUrl,
        auth_user_id: authData.user?.id,
      });
    if (productResponseError) throw productResponseError;
    return {
      success: true,
      message: "Product Created Successfully",
      data: productResponse,
    };
  } catch (error: unknown) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

//GRANT SELECT ON TABLE public.products TO anon, authenticated;
export const getAdminProductsFns = async () => {
  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    // console.log("authData", authData);
    // const { data: products, error: productsError } = await supabase.from(
    //   "products",
    // ).select(`
    //     *,
    //     creator:users!products_auth_user_id_fkey (
    //       id,
    //       auth_user_id,
    //       name,
    //       email,
    //       role
    //     )
    //   `); //for forgin key data showing

    if (authError) throw authError;
    if (!authData?.user) throw new Error("User not authenticated");

    // Get the user's profile and role
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("role")
      .eq("auth_user_id", authData?.user.id)
      .single();

    if (userError) throw userError;

    // Start product query with creator details
    let query = supabase.from("products").select(`
        *,
        creator:users (
          id,
          auth_user_id,
          name,
          email,
          role
        )
      `);

    // Vendor can see only their own products
    if (userData.role === "vendor") {
      query = query.eq("auth_user_id", authData?.user.id);
    }

    // Admin will fetch all products
    if (userData.role !== "admin" && userData.role !== "vendor") {
      throw new Error("You are not authorized to access products");
    }

    const { data: products, error: productsError } = await query;

    if (productsError) throw productsError;
    return {
      success: true,
      message: "Fetched Product List",
      data: products,
    };
  } catch (error: unknown) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

// export const getProductsFns = async () => {
//   try {
//     const { data: products, error: productsError } = await supabase
//       .from("products")
//       .select("*")
//       .eq("isPublished", true);
//     if (productsError) throw productsError;
//     return {
//       success: true,
//       message: "Product Fetched Successfully",
//       data: products,
//     };
//   } catch (error: unknown) {
//     return {
//       success: false,
//       message: getErrorMessage(error),
//     };
//   }
// };

export const getProductsFns = async ({
  search = "",
  category = "all",
  sortOrder = "asc",
}: ProductFilterParams = {}) => {
  try {
    let query = supabase.from("products").select("*").eq("isPublished", true);

    // Search by product name
    if (search.trim()) {
      query = query.ilike("name", `%${search.trim()}%`);
    }

    // Category filter
    if (category !== "all") {
      query = query.eq("category", category);
    }

    // Sorting by product name
    query = query.order("name", {
      ascending: sortOrder === "asc",
    });

    const { data: products, error: productsError } = await query;

    if (productsError) throw productsError;

    return {
      success: true,
      message: "Products fetched successfully",
      data: products,
    };
  } catch (error: unknown) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

export const updateProductStatusFns = async ({
  // EXISTS (
  //   SELECT 1
  //   FROM public.users AS u
  //   WHERE u.auth_user_id = auth.uid()
  //     AND u.role = 'admin'
  // )
  //GRANT UPDATE ON TABLE public.products TO authenticated;
  // -run sql editor
  //Those options are PostgreSQL role attributes, not table-level permissions. You are currently looking at the database role configuration for authenticated.
  id,
  isPublished,
}: {
  id: string;
  isPublished: boolean;
}) => {
  try {
    const { data: categoryUpdate, error: categoryUpdateError } = await supabase
      .from("products")
      .update({
        isPublished: !isPublished,
      })
      .eq("id", id);
    if (categoryUpdateError) throw categoryUpdateError;
    return {
      success: true,
      message: "Status Updated Successfully!!",
      data: categoryUpdate,
    };
  } catch (error: unknown) {
    // console.log("error coming register fns", error);
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};
