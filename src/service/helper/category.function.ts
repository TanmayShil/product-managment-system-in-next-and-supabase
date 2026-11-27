import { supabase } from "@/lib/supbaseClient";
import { getErrorMessage } from "./global.helper";
import { categoryPayloadType } from "../validation/category.validation";

//GRANT SELECT ON TABLE public.category TO anon, authenticated; - run on sql editor
// true with anon and authentication
export const getAdminCategoryListFns = async () => {
  try {
    const { data: categories, error: categoriesError } = await supabase
      .from("category")
      .select("*");
    if (categoriesError) throw categoriesError;
    // console.log("categories in categories fns", categories);
    return {
      success: true,
      message: "Fetched Admin Categories List",
      data: categories,
    };
  } catch (error: unknown) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

export const getCategoryListFns = async () => {
  try {
    const { data: categories, error: categoriesError } = await supabase
      .from("category")
      .select("*")
      .eq("isPublished", true);
    if (categoriesError) throw categoriesError;
    // console.log("categories in categories fns", categories);
    return {
      success: true,
      message: "Fetched categories List",
      data: categories,
    };
  } catch (error: unknown) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

export const createCategoryFns = async (data: categoryPayloadType) => {
  try {
    let imageUrl = null;
    if (data.image) {
      //image  handle
      const ext = data.image?.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("category-image")
        .upload(fileName, data.image as File);

      if (uploadError) throw uploadError;

      const { data: imageData } = supabase.storage
        .from("category-image")
        .getPublicUrl(fileName);
      imageUrl = imageData.publicUrl;
    }
    const { data: categoryResponse, error: categoryResponseError } =
      await supabase.from("category").insert({
        name: data.name,
        desc: data.desc,
        isPublished: true,
        image: imageUrl,
      });
    if (categoryResponseError) throw categoryResponseError;
    console.log("response in categoryResponse fns", categoryResponse);
    return {
      success: true,
      message: "Create Category Successfully",
      data: categoryResponse,
    };
  } catch (error: unknown) {
    // console.log("error coming register fns", error);
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
};

export const updateCategoryStatusFns = async ({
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
  isPublished,
}: {
  id: string;
  isPublished: boolean;
}) => {
  try {
    const { data: categoryUpdate, error: categoryUpdateError } = await supabase
      .from("category")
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
