import { authApi } from "../../api/modules/auth/authApi";
import { LoginForm } from "../../features/auth";
import { createLoginAction } from "./loginAction";

export const loginAdminAction = createLoginAction(
  (dto) => authApi.loginAdmin(dto),
  "/admin",
);

export function AdminLoginPage() {
  return (
    <LoginForm
      title="تسجيل دخول المشرف"
      subtitle="لوحة إدارة المنصة والمحتوى والحسابات"
      otherLoginLinks={[
        { to: "/auth/login/user", label: "دخول المستخدمين" },
        { to: "/auth/login/library", label: "دخول المكتبات" },
      ]}
    />
  );
}
