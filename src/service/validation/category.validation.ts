import * as yup from "yup";

export const categorySchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Full name is required")
    .min(3, "Name must contain at least 3 characters")
    .max(50, "Name cannot exceed 50 characters"),
  desc: yup.string().trim().required("description required"),
  image: yup.mixed().required("Image is required"),
});

export type categoryPayloadType = yup.InferType<typeof categorySchema>;
