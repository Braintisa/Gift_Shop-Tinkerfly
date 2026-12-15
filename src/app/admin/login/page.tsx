import AdminLogin from "@/pages/AdminLogin";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  const isLocalDatabase = process.env.NODE_ENV === "development" && !process.env.DATABASE_URL;
  return <AdminLogin allowPasswordRecovery={!isLocalDatabase} />;
}

