
import * as yup from "yup";

export const registerSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Full name is required")
    .min(3, "Name must contain at least 3 characters")
    .max(50, "Name cannot exceed 50 characters"),

  email: yup
    .string()
    .trim()
    .email("Please enter a valid email address")
    .required("Email address is required"),

  phone: yup
    .string()
    .required("Phone number is required")
    .matches(
      /^[6-9]\d{9}$/,
      "Please enter a valid 10-digit Indian mobile number"
    ),

  password: yup
    .string()
    .required("Password is required")
    .min(8, "Password must contain at least 8 characters")
    .matches(/[A-Z]/, "At least one uppercase letter is required")
    .matches(/[a-z]/, "At least one lowercase letter is required")
    .matches(/[0-9]/, "At least one number is required")
    .matches(
      /[^A-Za-z0-9]/,
      "At least one special character is required"
    ),

  confirmPassword: yup
    .string()
    .required("Please confirm your password")
    .oneOf([yup.ref("password")], "Passwords do not match"),
});
