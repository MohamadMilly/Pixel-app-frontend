import { memo } from "react";
import type { AuditLogView } from "../../../api/modules/audit/auditApi";
import { Badge } from "../../../shared/components/ui/Badge";
import { Text } from "../../../shared/components/ui/Text";
import { formatDate } from "../../../shared/utils/formatDate";

export const AuditLogRow = memo(function AuditLogRow({
  log,
}: {
  log: AuditLogView;
}) {
  return (
    <article
      className="rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:p-5"
      dir="rtl"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">{log.action}</Badge>
          {log.actorRole && (
            <Badge variant="muted" className="text-xs">
              {log.actorRole} #{log.actorAccountId ?? "—"}
            </Badge>
          )}
          {log.targetType && (
            <Text className="text-xs text-muted">
              الهدف: {log.targetType} #{log.targetId ?? "—"}
            </Text>
          )}
        </div>
        <span className="text-xs text-muted">
          {formatDate(log.createdAt)} · {log.ip ?? "—"}
        </span>
      </div>

      {log.metadata !== null && log.metadata !== undefined && (
        <pre
          dir="ltr"
          className="mt-3 overflow-x-auto rounded-xl border border-slate-200/80 bg-background p-3 text-xs text-foreground"
        >
          {JSON.stringify(log.metadata, null, 2)}
        </pre>
      )}
    </article>
  );
});
