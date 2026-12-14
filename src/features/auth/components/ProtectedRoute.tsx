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
        <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-secondary p-5 text-center shadow-xs sm:p-8">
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
