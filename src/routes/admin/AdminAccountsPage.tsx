import { useCallback } from "react";
import {
  Form,
  useActionData,
  useLoaderData,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { Users } from "lucide-react";
import {
  accountsApi,
  type AccountAdminView,
} from "../../api/modules/accounts/accountsApi";
import type { PageInfo } from "../../api/types/response.types";
import { AccountRow } from "../../features/account";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { Input } from "../../shared/components/ui/Input";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import type { AccountStatus, UserRole } from "../../shared/types/account.types";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface AdminAccountsLoaderData {
  accounts: AccountAdminView[];
  pageInfo: PageInfo<number>;
}

export async function adminAccountsLoader({
  request,
}: LoaderFunctionArgs): Promise<AdminAccountsLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const role = url.searchParams.get("role") as UserRole | null;
  const status = url.searchParams.get("status") as AccountStatus | null;
  const username = url.searchParams.get("username")?.trim() || undefined;

  const [error, response] = await to(
    accountsApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 20,
      role: role || undefined,
      status: status || undefined,
      username,
    }),
  );

  if (error || !response) throw error;
  return { accounts: response.data, pageInfo: response.pageInfo };
}

export async function adminAccountsAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const accountId = Number(formData.get("accountId"));

  if (!Number.isInteger(accountId) || accountId <= 0) {
    return { error: "معرف الحساب غير صالح." };
  }

  if (intent === "ban") {
    const [err] = await to<unknown, UnifiedError>(accountsApi.ban(accountId));
    return err ? { error: err.message } : { success: "تم حظر الحساب." };
  }

  if (intent === "unban") {
    const [err] = await to<unknown, UnifiedError>(accountsApi.unban(accountId));
    return err ? { error: err.message } : { success: "تم رفع الحظر عن الحساب." };
  }

  return null;
}

export function AdminAccountsPage() {
  const { accounts: initialAccounts, pageInfo } =
    useLoaderData<AdminAccountsLoaderData>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();
  const [searchParams] = useSearchParams();

  const extractPage = useCallback(
    (data: AdminAccountsLoaderData) => ({
      items: data.accounts,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((acc: AccountAdminView) => acc.id, []);

  const { items: accounts, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<AccountAdminView, AdminAccountsLoaderData>({
      initialItems: initialAccounts,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
    });

  return (
    <PageContainer>
      <header className="mb-8 space-y-4">
        <div>
          <PageTitle Icon={Users} title="إدارة الحسابات" />
          <Text>استعراض حسابات المستخدمين والمكتبات وإجراءات الحظر.</Text>
        </div>

        <Form
          method="get"
          className="grid gap-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:grid-cols-[1fr_160px_160px_auto] sm:p-4"
        >
          <Input
            name="username"
            defaultValue={searchParams.get("username") ?? ""}
            placeholder="بحث باسم المستخدم..."
            aria-label="اسم المستخدم"
          />
          <select
            name="role"
            defaultValue={searchParams.get("role") ?? ""}
            aria-label="الدور"
            className="rounded-xl border border-slate-300/90 bg-background px-3 py-2 text-sm"
          >
            <option value="">كل الأدوار</option>
            <option value="USER">USER</option>
            <option value="LIBRARY">LIBRARY</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <select
            name="status"
            defaultValue={searchParams.get("status") ?? ""}
            aria-label="الحالة"
            className="rounded-xl border border-slate-300/90 bg-background px-3 py-2 text-sm"
          >
            <option value="">كل الحالات</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="BANNED">BANNED</option>
            <option value="SUSPENDED">SUSPENDED</option>
            <option value="DELETED">DELETED</option>
          </select>
          <Button type="submit">تصفية</Button>
        </Form>
      </header>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}
      {actionData?.success && (
        <div className="mb-4 rounded-xl border border-success bg-success-surface p-3 text-sm text-success">
          {actionData.success}
        </div>
      )}

      {accounts.length > 0 ? (
        <>
          <div className="space-y-3">
            {accounts.map((acc) => (
              <AccountRow
                key={acc.id}
                account={acc}
                detailTo={`/admin/accounts/${acc.id}`}
                actions={
                  acc.role !== "ADMIN" ? (
                    acc.status === "BANNED" ? (
                      <ConfirmDialog
                        triggerLabel="فك الحظر"
                        triggerVariant="default"
                        confirmVariant="default"
                        title="تأكيد فك حظر الحساب"
                        description={`هل تريد فك الحظر عن "${acc.username || `#${acc.id}`}"؟ سيتمكن من الوصول إلى المنصة مجدداً.`}
                        confirmLabel="نعم، فك الحظر"
                        formFields={{ intent: "unban", accountId: acc.id }}
                      />
                    ) : (
                      <ConfirmDialog
                        triggerLabel="حظر"
                        triggerVariant="danger"
                        confirmVariant="danger"
                        title="تأكيد حظر الحساب"
                        description={`هل أنت متأكد من حظر "${acc.username || `#${acc.id}`}"؟ سيتم إيقاف جلساته وإخفاء مكتبته فوراً.`}
                        confirmLabel="نعم، حظر الحساب"
                        formFields={{ intent: "ban", accountId: acc.id }}
                      />
                    )
                  ) : null
                }
              />
            ))}
          </div>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">تم عرض جميع الحسابات.</Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-12 text-center text-muted">
          لا توجد حسابات مطابقة.
        </Text>
      )}
    </PageContainer>
  );
}
