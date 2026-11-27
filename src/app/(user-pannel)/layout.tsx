import Footer from "@/layouts/user-pannel/Footer";
import Header from "@/layouts/user-pannel/Header";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My App",
  description: "Learning NextJS Routing....",
};

export default function UserLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-col">
      <Header />
      {children}
      <Footer />
    </div>
  );
}
