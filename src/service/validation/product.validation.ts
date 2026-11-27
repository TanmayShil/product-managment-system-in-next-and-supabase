import * as yup from "yup";

export const productSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Full name is required")
    .min(3, "Name must contain at least 3 characters")
    .max(50, "Name cannot exceed 50 characters"),
  category: yup.string().trim().required("categoryis required"),
  price: yup.string().required("Price is required"),
  imageurl: yup.mixed().required("Password is required"),
});

export type ProductPayloadType = yup.InferType<typeof productSchema>;
