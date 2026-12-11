import { Outlet, useLoaderData } from "react-router";
import type {
  AccountView,
  UserRole,
} from "../../../shared/types/account.types";

export interface ProtectedRouteProps {
  allowedRoles: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const account = useLoaderData<AccountView>();

  if (!allowedRoles.includes(account.role)) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[70vh] items-center justify-center px-4"
      >
        <div className="space-y-4 rounded-2xl border border-secondary bg-surface-disabled p-8 text-center">
          <h1 className="text-3xl font-bold text-foreground">غير مصرح</h1>
          <p className="text-muted">
            ليس لديك صلاحية للوصول إلى هذه الصفحة بصفتك الحالية.
          </p>
        </div>
      </main>
    );
  }

  return <Outlet context={account} />;
}
