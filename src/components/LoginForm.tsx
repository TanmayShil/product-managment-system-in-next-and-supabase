"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";

import { LoginPayload } from "@/types/interface/auth.interface";
import { loginSchema } from "@/service/validation/login.validation";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/useAuthStore";

const LoginForm = () => {
  const router = useRouter();
  const { showLoginPassword, isLoading, toggleLoginPassword, userLogin } =
    useAuthStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginPayload>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginPayload) => {
    // console.log("Login Data:", data);
    const response = await userLogin(data);
    console.log("response in login form", response);
    if (response.success) {
      toast.success(response.message);
      if (
        response.data?.user?.role === "admin" ||
        response.data?.user?.role === "vendor"
      ) {
        router.push("admin/dashboard");
      } else {
        router.push("/");
      }
    } else {
      toast.error(response.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email" className="font-semibold">
          Email Address
        </Label>

        <div className="relative">
          <Mail
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />

          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            {...register("email")}
            className={`h-12 rounded-xl pl-10 ${
              errors.email ? "border-red-500" : ""
            }`}
          />
        </div>
        {errors.email && (
          <p role="alert" className="text-xs font-medium text-red-500">
            {errors.email.message}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="font-semibold">
          Password
        </Label>
        <div className="relative">
          <LockKeyhole
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <Input
            id="password"
            type={showLoginPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            {...register("password")}
            className={`h-12 rounded-xl pl-10 pr-11 ${
              errors.password ? "border-red-500" : ""
            }`}
          />
          <button
            type="button"
            onClick={() => toggleLoginPassword()}
            aria-label={showLoginPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {errors.password && (
          <p role="alert" className="text-xs font-medium text-red-500">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={isLoading}
        className="h-12 w-full rounded-xl bg-green-600 text-base font-semibold text-white shadow-md hover:bg-green-700"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Signing In...
          </>
        ) : (
          <>
            Login to Account
            <ArrowRight className="ml-2 h-5 w-5" />
          </>
        )}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        By continuing, you agree to our Terms of Service and Privacy Policy.
      </p>
    </form>
  );
};

export default LoginForm;
