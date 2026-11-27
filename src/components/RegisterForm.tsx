"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";

import { RegisterPayload } from "@/types/interface/auth.interface";
import { registerSchema } from "@/service/validation/register.validation";

import {
  User,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  UserPlus,
  Loader2,
} from "lucide-react";
;
import { toast } from "sonner";
import useAuthStore from "@/store/useAuthStore";

const RegisterForm = () => {
  const { showRegisterPassword, showConfirmPassword, isLoading, toggleRegisterPassword, toggleConfirmPassword, userRegister } =
    useAuthStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterPayload>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterPayload) => {
    // console.log("Registration Data:(", data);
     const response = await userRegister(data);
    console.log("response in register form", response)
    if(response.success){
      toast.success(response.message)
    }else{
        toast.error(response.message)
    }
   
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>

        <div className="relative">
          <User
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            id="name"
            placeholder="Enter your full name"
            autoComplete="name"
            {...register("name")}
            className="h-11 rounded-xl pl-10"
          />
        </div>

        {errors.name && (
          <p className="text-xs font-medium text-red-500">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="register-email">Email Address</Label>

        <div className="relative">
          <Mail
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            id="register-email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            {...register("email")}
            className="h-11 rounded-xl pl-10"
          />
        </div>

        {errors.email && (
          <p className="text-xs font-medium text-red-500">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Phone */}
      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number</Label>

        <div className="relative">
          <Phone
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            id="phone"
            type="tel"
            placeholder="Enter 10-digit mobile number"
            autoComplete="tel-national"
            maxLength={10}
            {...register("phone")}
            className="h-11 rounded-xl pl-10"
          />
        </div>

        {errors.phone && (
          <p className="text-xs font-medium text-red-500">
            {errors.phone.message}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-password">Password</Label>

        <div className="relative">
          <LockKeyhole
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            id="register-password"
            type={showRegisterPassword ? "text" : "password"}
            placeholder="Create a strong password"
            autoComplete="new-password"
            {...register("password")}
            className="h-11 rounded-xl pl-10 pr-11"
          />
          <button
            type="button"
            onClick={() => toggleRegisterPassword()}
            aria-label={
              showRegisterPassword ? "Hide password" : "Show password"
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showRegisterPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {errors.password && (
          <p className="text-xs font-medium text-red-500">
            {errors.password.message}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm Password</Label>
        <div className="relative">
          <LockKeyhole
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your password"
            autoComplete="new-password"
            {...register("confirmPassword")}
            className="h-11 rounded-xl pl-10 pr-11"
          />
          <button
            type="button"
            onClick={() => toggleConfirmPassword()}
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {errors.confirmPassword && (
          <p className="text-xs font-medium text-red-500">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>
      <Button
        type="submit"
        disabled={isLoading}
        className="h-11 w-full rounded-xl bg-green-600 font-semibold text-white hover:bg-green-700"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Creating Account...
          </>
        ) : (
          <>
            <UserPlus className="mr-2 h-5 w-5" />
            Create Account
          </>
        )}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        By creating an account, you agree to our Terms of Service and Privacy
        Policy.
      </p>
    </form>
  );
};

export default RegisterForm;
