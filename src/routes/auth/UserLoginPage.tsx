import { authApi } from "../../api/modules/auth/authApi";
import { LoginForm } from "../../features/auth";
import { createLoginAction } from "./loginAction";

export const loginUserAction = createLoginAction(
  (dto) => authApi.loginUser(dto),
  "/bookslist",
);

export function UserLoginPage() {
  return (
    <LoginForm
      title="تسجيل دخول المستخدم"
      subtitle="سجّل دخولك لطلب طباعة الكتب ومتابعة طلباتك"
      signupPath="/auth/signup/user"
      signupLabel="إنشاء حساب مستخدم جديد"
      otherLoginLinks={[
        { to: "/auth/login/library", label: "دخول المكتبات" },
        { to: "/auth/login/admin", label: "دخول المشرفين" },
      ]}
    />
  );
}
