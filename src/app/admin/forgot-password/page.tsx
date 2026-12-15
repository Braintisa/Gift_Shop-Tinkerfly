import AdminForgotPassword from "@/pages/AdminForgotPassword";
import { redirect } from "next/navigation";

export default function AdminForgotPasswordPage() {
  if (process.env.NODE_ENV === "development" && !process.env.DATABASE_URL) redirect("/admin/login");
  return <AdminForgotPassword />;
}
