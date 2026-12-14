import { memo } from "react";
import { useForm } from "react-hook-form";
import { useActionData, useNavigation, useSubmit } from "react-router";
import { Button } from "../../../shared/components/ui/Button";
import { Heading } from "../../../shared/components/ui/Heading";
import { Input } from "../../../shared/components/ui/Input";
import { Text } from "../../../shared/components/ui/Text";
import { TextLink } from "../../../shared/components/ui/TextLink";

interface LoginFormValues {
  username: string;
  password: string;
}

interface LoginFormProps {
  title: string;
  subtitle: string;
  signupPath?: string;
  signupLabel?: string;
  otherLoginLinks?: { to: string; label: string }[];
}

export const LoginForm = memo(function LoginForm({
  title,
  subtitle,
  signupPath,
  signupLabel,
  otherLoginLinks = [],
}: LoginFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>();
  const submit = useSubmit();
  const actionData = useActionData<{ error?: string } | undefined>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const onSubmit = (data: LoginFormValues) => {
    submit(
      { username: data.username, password: data.password },
      { method: "post" },
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-sm sm:p-8">
      <div className="mb-6 space-y-2 text-center">
        <Heading level={1} className="text-2xl sm:text-3xl">
          {title}
        </Heading>
        <Text className="text-sm">{subtitle}</Text>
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
            placeholder="أدخل اسم المستخدم"
            aria-invalid={errors.username ? "true" : "false"}
            {...register("username", {
              required: "اسم المستخدم مطلوب",
              minLength: {
                value: 1,
                message: "يرجى إدخال اسم المستخدم",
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
            autoComplete="current-password"
            placeholder="أدخل كلمة المرور"
            aria-invalid={errors.password ? "true" : "false"}
            {...register("password", {
              required: "كلمة المرور مطلوبة",
              maxLength: {
                value: 72,
                message: "الحد الأقصى لكلمة المرور 72 حرفاً",
              },
            })}
          />
          {errors.password && (
            <p className="text-xs text-danger">{errors.password.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full py-2.5">
          {isSubmitting ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
        </Button>
      </form>

      {(signupPath || otherLoginLinks.length > 0) && (
        <div className="mt-6 space-y-3 border-t border-slate-200/90 pt-4 text-center text-sm">
          {signupPath && signupLabel && (
            <p className="text-muted">
              ليس لديك حساب؟{" "}
              <TextLink to={signupPath} className="px-1">
                {signupLabel}
              </TextLink>
            </p>
          )}
          {otherLoginLinks.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {otherLoginLinks.map((link) => (
                <TextLink key={link.to} to={link.to} className="px-1 text-xs">
                  {link.label}
                </TextLink>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
});
