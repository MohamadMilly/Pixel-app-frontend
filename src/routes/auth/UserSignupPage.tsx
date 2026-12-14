import { useForm } from "react-hook-form";
import {
  redirect,
  useActionData,
  useNavigation,
  useSubmit,
  type ActionFunctionArgs,
} from "react-router";
import { saveTokens } from "../../api/authSession";
import { authApi } from "../../api/modules/auth/authApi";
import type { AuthTokenView } from "../../api/modules/auth/dtos/shared.types";
import type { ApiSuccessResponse } from "../../api/types/response.types";
import { Button } from "../../shared/components/ui/Button";
import { Heading } from "../../shared/components/ui/Heading";
import { Input } from "../../shared/components/ui/Input";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface UserSignupFormValues {
  username: string;
  password: string;
  firstname?: string;
  lastname?: string;
}

export async function signupUserAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const firstname = String(formData.get("firstname") ?? "").trim();
  const lastname = String(formData.get("lastname") ?? "").trim();

  const [error, response] = await to<
    ApiSuccessResponse<AuthTokenView>,
    UnifiedError
  >(
    authApi.signupUser({
      username,
      password,
      ...(firstname ? { firstname } : {}),
      ...(lastname ? { lastname } : {}),
    }),
  );

  if (error || !response) {
    return {
      error: error?.message || "فشل إنشاء الحساب، يرجى التحقق من البيانات.",
    };
  }

  saveTokens(response.data.accessToken, response.data.refreshToken);
  return redirect("/bookslist");
}

export function UserSignupPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserSignupFormValues>();
  const submit = useSubmit();
  const actionData = useActionData<{ error?: string } | undefined>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const onSubmit = (data: UserSignupFormValues) => {
    submit(
      {
        username: data.username,
        password: data.password,
        firstname: data.firstname ?? "",
        lastname: data.lastname ?? "",
      },
      { method: "post" },
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-sm sm:p-8">
      <div className="mb-6 space-y-2 text-center">
        <Heading level={1} className="text-2xl sm:text-3xl">
          إنشاء حساب مستخدم
        </Heading>
        <Text className="text-sm">
          انضم لطلب طباعة الكتب من أقرب مكتبة إليك
        </Text>
      </div>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="firstname"
              className="block text-sm font-medium text-foreground"
            >
              الاسم الأول
            </label>
            <Input
              id="firstname"
              placeholder="مثال: أحمد"
              {...register("firstname", {
                maxLength: { value: 50, message: "الحد الأقصى 50 حرفاً" },
              })}
            />
            {errors.firstname && (
              <p className="text-xs text-danger">{errors.firstname.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="lastname"
              className="block text-sm font-medium text-foreground"
            >
              الكنية
            </label>
            <Input
              id="lastname"
              placeholder="اكتب الكنية..."
              {...register("lastname", {
                maxLength: { value: 50, message: "الحد الأقصى 50 حرفاً" },
              })}
            />
            {errors.lastname && (
              <p className="text-xs text-danger">{errors.lastname.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="username"
            className="block text-sm font-medium text-foreground"
          >
            اسم المستخدم
          </label>
          <Input
            id="username"
            autoComplete="username"
            placeholder="أحرف إنجليزية وأرقام أو _ . -"
            aria-invalid={errors.username ? "true" : "false"}
            {...register("username", {
              required: "اسم المستخدم مطلوب",
              minLength: { value: 3, message: "الحد الأدنى 3 أحرف" },
              maxLength: { value: 32, message: "الحد الأقصى 32 حرفاً" },
              pattern: {
                value: /^[a-zA-Z0-9_.-]+$/,
                message: "يُسمح فقط بالأحرف الإنجليزية والأرقام و _ . -",
              },
            })}
          />
          {errors.username && (
            <p className="text-xs text-danger">{errors.username.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-foreground"
          >
            كلمة المرور
          </label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="8 أحرف على الأقل"
            aria-invalid={errors.password ? "true" : "false"}
            {...register("password", {
              required: "كلمة المرور مطلوبة",
              minLength: { value: 8, message: "الحد الأدنى 8 أحرف" },
              maxLength: { value: 72, message: "الحد الأقصى 72 حرفاً" },
            })}
          />
          {errors.password && (
            <p className="text-xs text-danger">{errors.password.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full py-2.5">
          {isSubmitting ? "جارٍ إنشاء الحساب..." : "إنشاء الحساب"}
        </Button>
      </form>

      <div className="mt-6 border-t border-secondary pt-4 text-center text-sm text-muted">
        لديك حساب بالفعل؟{" "}
        <TextLink to="/auth/login/user" className="px-1">
          تسجيل الدخول
        </TextLink>
      </div>
    </section>
  );
}
