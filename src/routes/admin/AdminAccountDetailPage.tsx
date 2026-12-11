import {
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowRight, Users } from "lucide-react";
import {
  accountsApi,
  type AccountAdminView,
} from "../../api/modules/accounts/accountsApi";
import { AccountRow } from "../../features/account";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { ConfirmDialog } from "../../shared/components/ui/ConfirmDialog";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

export async function adminAccountDetailLoader({ params }: LoaderFunctionArgs) {
  const accountId = Number(params.accountId);
  const [error, response] = await to(accountsApi.getById(accountId));
  if (error || !response) throw error;
  return { account: response.data };
}

export async function adminAccountDetailAction({
  params,
  request,
}: ActionFunctionArgs) {
  const accountId = Number(params.accountId);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "ban") {
    const [err] = await to<unknown, UnifiedError>(accountsApi.ban(accountId));
    return err ? { error: err.message } : { success: "تم حظر الحساب." };
  }
  if (intent === "unban") {
    const [err] = await to<unknown, UnifiedError>(accountsApi.unban(accountId));
    return err ? { error: err.message } : { success: "تم رفع الحظر." };
  }
  return null;
}

export function AdminAccountDetailPage() {
  const { account } = useLoaderData<{ account: AccountAdminView }>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();

  return (
    <PageContainer>
      <div className="mb-6">
        <TextLink to="/admin/accounts">
          <ArrowRight aria-hidden="true" size={18} />
          العودة إلى الحسابات
        </TextLink>
      </div>

      <header className="mb-6">
        <PageTitle
          Icon={Users}
          title={`تفاصيل الحساب #${account.id}`}
        />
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

      <AccountRow
        account={account}
        actions={
          account.role !== "ADMIN" ? (
            account.status === "BANNED" ? (
              <ConfirmDialog
                triggerLabel="فك الحظر"
                triggerVariant="default"
                confirmVariant="default"
                title="تأكيد فك حظر الحساب"
                description={`هل تريد فك الحظر عن "${account.username || `#${account.id}`}"؟`}
                confirmLabel="نعم، فك الحظر"
                formFields={{ intent: "unban" }}
              />
            ) : (
              <ConfirmDialog
                triggerLabel="حظر الحساب"
                triggerVariant="danger"
                confirmVariant="danger"
                title="تأكيد حظر الحساب"
                description={`هل أنت متأكد من حظر "${account.username || `#${account.id}`}"؟ سيتم منعه من الوصول فوراً.`}
                confirmLabel="نعم، حظر الحساب"
                formFields={{ intent: "ban" }}
              />
            )
          ) : null
        }
      />
    </PageContainer>
  );
}
