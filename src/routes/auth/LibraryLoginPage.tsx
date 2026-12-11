import { authApi } from "../../api/modules/auth/authApi";
import { LoginForm } from "../../features/auth";
import { createLoginAction } from "./loginAction";

export const loginLibraryAction = createLoginAction(
  (dto) => authApi.loginLibrary(dto),
  "/library",
);

export function LibraryLoginPage() {
  return (
    <LoginForm
      title="تسجيل دخول المكتبة"
      subtitle="إدارة طلبات الطباعة الواردة واشتراكات المكتبة"
      signupPath="/auth/signup/library"
      signupLabel="تسجيل مكتبة جديدة"
      otherLoginLinks={[
        { to: "/auth/login/user", label: "دخول المستخدمين" },
        { to: "/auth/login/admin", label: "دخول المشرفين" },
      ]}
    />
  );
}
