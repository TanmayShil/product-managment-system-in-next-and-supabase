"use client";

import { ThemeProvider } from "@/components/theme-provider";
import React from "react";
import { Toaster } from "sonner";

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Toaster position="top-left" richColors closeButton />
          {children}
        </ThemeProvider>
    </>
  );
};

export default Providers;
