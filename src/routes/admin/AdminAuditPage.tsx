import { useCallback } from "react";
import {
  Form,
  useLoaderData,
  useSearchParams,
  type LoaderFunctionArgs,
} from "react-router";
import { FileText } from "lucide-react";
import { auditApi, type AuditLogView } from "../../api/modules/audit/auditApi";
import type { PageInfo } from "../../api/types/response.types";
import { AuditLogRow } from "../../features/audit";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Input } from "../../shared/components/ui/Input";
import { Spinner } from "../../shared/components/ui/Spinner";
import { Text } from "../../shared/components/ui/Text";
import { useInfiniteScroll } from "../../shared/hooks/useInfiniteScroll";
import { to } from "../../shared/utils/errors/to";

interface AdminAuditLoaderData {
  logs: AuditLogView[];
  pageInfo: PageInfo<number>;
}

export async function adminAuditLoader({
  request,
}: LoaderFunctionArgs): Promise<AdminAuditLoaderData> {
  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const limit = url.searchParams.get("limit");
  const action = url.searchParams.get("action")?.trim() || undefined;
  const actorAccountId = url.searchParams.get("actorAccountId");
  const targetType = url.searchParams.get("targetType")?.trim() || undefined;
  const targetId = url.searchParams.get("targetId")?.trim() || undefined;
  const from = url.searchParams.get("from")?.trim() || undefined;
  const toParam = url.searchParams.get("to")?.trim() || undefined;

  const [error, response] = await to(
    auditApi.list({
      cursor: cursor ? Number(cursor) : undefined,
      limit: limit ? Number(limit) : 25,
      sortOrder: "desc",
      action,
      actorAccountId: actorAccountId ? Number(actorAccountId) : undefined,
      targetType,
      targetId,
      from,
      to: toParam,
    }),
  );

  if (error || !response) throw error;
  return { logs: response.data, pageInfo: response.pageInfo };
}

export function AdminAuditPage() {
  const { logs: initialLogs, pageInfo } =
    useLoaderData<AdminAuditLoaderData>();
  const [searchParams] = useSearchParams();

  const extractPage = useCallback(
    (data: AdminAuditLoaderData) => ({
      items: data.logs,
      pageInfo: data.pageInfo,
    }),
    [],
  );
  const getKey = useCallback((log: AuditLogView) => log.id, []);

  const { items: logs, hasNextPage, isLoadingMore, sentinelRef } =
    useInfiniteScroll<AuditLogView, AdminAuditLoaderData>({
      initialItems: initialLogs,
      initialPageInfo: pageInfo,
      extractPage,
      getKey,
      defaultLimit: 25,
    });

  return (
    <PageContainer>
      <header className="mb-8 space-y-4">
        <div>
          <PageTitle Icon={FileText} title="سجل التدقيق الأمني" />
          <Text>مراجعة جميع الأحداث والعمليات المسجلة في النظام.</Text>
        </div>

        <Form
          method="get"
          className="grid gap-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:grid-cols-3 sm:p-4 lg:grid-cols-6"
        >
          <Input
            name="action"
            defaultValue={searchParams.get("action") ?? ""}
            placeholder="الحدث (مثال: auth.login)"
          />
          <Input
            name="actorAccountId"
            type="number"
            defaultValue={searchParams.get("actorAccountId") ?? ""}
            placeholder="معرف الفاعل"
          />
          <Input
            name="targetType"
            defaultValue={searchParams.get("targetType") ?? ""}
            placeholder="نوع الهدف"
          />
          <Input
            name="from"
            type="date"
            aria-label="من تاريخ"
            defaultValue={searchParams.get("from") ?? ""}
          />
          <Input
            name="to"
            type="date"
            aria-label="إلى تاريخ"
            defaultValue={searchParams.get("to") ?? ""}
          />
          <Button type="submit">تصفية</Button>
        </Form>
      </header>

      {logs.length > 0 ? (
        <>
          <div className="space-y-3">
            {logs.map((log) => (
              <AuditLogRow key={log.id} log={log} />
            ))}
          </div>

          <div ref={sentinelRef} className="py-6 text-center">
            {isLoadingMore && <Spinner label="جارٍ تحميل المزيد..." />}
            {!hasNextPage && (
              <Text className="text-xs text-muted">نهاية سجل التدقيق.</Text>
            )}
          </div>
        </>
      ) : (
        <Text className="rounded-2xl border border-dashed border-slate-300 bg-secondary px-4 py-12 text-center text-muted">
          لا توجد سجلات مطابقة.
        </Text>
      )}
    </PageContainer>
  );
}
