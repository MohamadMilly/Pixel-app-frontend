import { memo, type ReactNode } from "react";
import type { AccountAdminView } from "../../../api/modules/accounts/accountsApi";
import { Badge } from "../../../shared/components/ui/Badge";
import { Heading } from "../../../shared/components/ui/Heading";
import { Text } from "../../../shared/components/ui/Text";
import { TextLink } from "../../../shared/components/ui/TextLink";
import type { AccountStatus, UserRole } from "../../../shared/types/account.types";
import { formatDate } from "../../../shared/utils/formatDate";

const ROLE_LABELS: Record<UserRole, string> = {
  USER: "مستخدم",
  LIBRARY: "مكتبة",
  ADMIN: "مشرف",
};

const STATUS_VARIANTS: Record<
  AccountStatus,
  "default" | "success" | "danger" | "muted"
> = {
  ACTIVE: "success",
  BANNED: "danger",
  SUSPENDED: "default",
  DELETED: "muted",
};

interface AccountRowProps {
  account: AccountAdminView;
  detailTo?: string;
  actions?: ReactNode;
}

export const AccountRow = memo(function AccountRow({
  account,
  detailTo,
  actions,
}: AccountRowProps) {
  const fullName = [account.firstname, account.lastname]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5"
      dir="rtl"
    >
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Heading level={2} className="text-lg">
            {account.username || `حساب #${account.id}`}
          </Heading>
          <Badge variant="default" className="text-xs">
            {ROLE_LABELS[account.role]}
          </Badge>
          <Badge variant={STATUS_VARIANTS[account.status]} className="text-xs">
            {account.status}
          </Badge>
        </div>

        <Text className="text-sm">
          {fullName ? `${fullName} · ` : ""}
          {account.library ? `المكتبة: ${account.library.title} · ` : ""}
          تاريخ الإنشاء: {formatDate(account.createdAt)}
        </Text>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {detailTo && (
          <TextLink to={detailTo} className="px-0 text-sm">
            التفاصيل
          </TextLink>
        )}
        {actions}
      </div>
    </article>
  );
});
