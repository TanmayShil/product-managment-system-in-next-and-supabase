"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import { Button } from "@/components/ui/button";
import useAuthStore from "@/store/useAuthStore";

const AuthDialog = () => {
  const { authDialog, authMode, closeAuthDialog, changeAuthMode } = useAuthStore()
  const isLogin = authMode === "login";
  const handleModeChange = (mode: "login" | "register") => {
    changeAuthMode(mode);
  };

  return (
    <Dialog
      open={authDialog}
      onOpenChange={(open) => {
        if (!open) closeAuthDialog();
      }}
    >
      <DialogContent className="w-[95%] max-w-md overflow-hidden rounded-2xl border-border bg-background p-0 shadow-2xl">
        <div className="bg-linear-to-br from-green-600 to-emerald-700 px-6 py-8 text-white">
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="text-2xl font-bold text-white">
              {isLogin ? "Welcome Back!" : "Create Your Account"}
            </DialogTitle>
          </DialogHeader>
        </div>
        <div className="px-6 pt-6">
          <div className="grid grid-cols-2 rounded-xl bg-muted p-1">
            <Button
              type="button"
              variant={isLogin ? "default" : "ghost"}
              onClick={() => handleModeChange("login")}
              className={`rounded-lg ${
                isLogin
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "text-muted-foreground"
              }`}
            >
              Login
            </Button>

            <Button
              type="button"
              variant={!isLogin ? "default" : "ghost"}
              onClick={() => handleModeChange("register")}
              className={`rounded-lg ${
                !isLogin
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "text-muted-foreground"
              }`}
            >
              Register
            </Button>
          </div>
        </div>

        <div className="px-6 py-6 h-90 overflow-auto">
          {isLogin ? <LoginForm /> : <RegisterForm />}
        </div>

        <DialogFooter className="flex flex-col items-center border-t border-border bg-muted/30 px-6 py-4 sm:flex-col">
          <p className="mt-2 text-center text-sm text-muted-foreground">
            {isLogin ? "Don't have an account?" : "Already have an account?"}

            <button
              type="button"
              onClick={() => handleModeChange(isLogin ? "register" : "login")}
              className="ml-1 font-semibold text-green-600 transition-colors hover:text-green-700 hover:underline"
            >
              {isLogin ? "Create Account" : "Login"}
            </button>
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AuthDialog;
