import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useActionData,
  useNavigation,
  useSubmit,
  type ActionFunctionArgs,
} from "react-router";
import { Upload } from "lucide-react";
import {
  filesApi,
  type FilePurpose,
  type FileView,
} from "../../api/modules/files/filesApi";
import { FileUploadField } from "../../features/file";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Badge } from "../../shared/components/ui/Badge";
import { Button } from "../../shared/components/ui/Button";
import { Heading } from "../../shared/components/ui/Heading";
import { Input } from "../../shared/components/ui/Input";
import { Text } from "../../shared/components/ui/Text";
import type { UnifiedError } from "../../shared/types/error.types";
import { formatDate } from "../../shared/utils/formatDate";
import { to } from "../../shared/utils/errors/to";

export async function adminFilesAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const fileId = Number(formData.get("fileId"));

  if (!Number.isInteger(fileId) || fileId <= 0) {
    return { error: "معرف الملف غير صالح." };
  }

  const [err, res] = await to<
    Awaited<ReturnType<typeof filesApi.verify>>,
    UnifiedError
  >(filesApi.verify(fileId));

  if (err || !res) {
    return { error: err?.message || "تعذر التحقق من الملف." };
  }
  return { verifiedFile: res.data };
}

export function AdminFilesPage() {
  const [purpose, setPurpose] = useState<FilePurpose>("FILE");
  const [recentFiles, setRecentFiles] = useState<FileView[]>([]);
  const actionData = useActionData<
    { error?: string; verifiedFile?: FileView } | undefined
  >();
  const submit = useSubmit();
  const navigation = useNavigation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ fileId: number }>();

  const handleUploaded = (file: FileView) => {
    setRecentFiles((prev) => [file, ...prev]);
  };

  const onVerifySubmit = (data: { fileId: number }) => {
    submit({ fileId: String(data.fileId) }, { method: "post" });
  };

  const displayFiles = actionData?.verifiedFile
    ? [
        actionData.verifiedFile,
        ...recentFiles.filter((f) => f.id !== actionData.verifiedFile!.id),
      ]
    : recentFiles;

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={Upload} title="إدارة ورفع الملفات والصور" />
        <Text>
          رفع ملفات الكتب (PDF) أو صور الأغلفة (JPEG / PNG / WebP) والتحقق منها
          تلقائياً.
        </Text>
      </header>

      <div className="space-y-8">
        <section className="space-y-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:p-5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-background p-1 text-sm">
            <button
              type="button"
              onClick={() => setPurpose("FILE")}
              className={`rounded-lg px-4 py-1.5 font-medium transition-colors ${
                purpose === "FILE"
                  ? "bg-accent text-on-accent"
                  : "text-muted hover:text-foreground"
              }`}
            >
              ملف كتاب (PDF)
            </button>
            <button
              type="button"
              onClick={() => setPurpose("IMAGE")}
              className={`rounded-lg px-4 py-1.5 font-medium transition-colors ${
                purpose === "IMAGE"
                  ? "bg-accent text-on-accent"
                  : "text-muted hover:text-foreground"
              }`}
            >
              صورة غلاف (IMAGE)
            </button>
          </div>

          <FileUploadField
            key={purpose}
            purpose={purpose}
            onUploaded={handleUploaded}
          />
        </section>

        <form
          onSubmit={handleSubmit(onVerifySubmit)}
          className="space-y-3 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:p-5"
          noValidate
        >
          <Heading level={2} className="text-lg">
            التحقق اليدوي من ملف مرفوع
          </Heading>
          {actionData?.error && (
            <div
              role="alert"
              className="rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
            >
              {actionData.error}
            </div>
          )}
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-52 flex-1 space-y-1">
              <Input
                type="number"
                placeholder="أدخل File ID للتحقق"
                aria-label="معرف الملف"
                {...register("fileId", {
                  required: "معرف الملف مطلوب",
                  valueAsNumber: true,
                  min: { value: 1, message: "يجب أن يكون رقماً موجباً" },
                })}
              />
              {errors.fileId && (
                <p className="text-xs text-danger">{errors.fileId.message}</p>
              )}
            </div>
            <Button type="submit" disabled={navigation.state === "submitting"}>
              تحقق من الملف
            </Button>
          </div>
        </form>

        {displayFiles.length > 0 && (
          <section className="space-y-3">
            <Heading level={2} className="text-lg">
              الملفات التي تم التحقق منها في هذه الجلسة
            </Heading>
            <ul className="space-y-2">
              {displayFiles.map((file) => (
                <li
                  key={file.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:p-4"
                >
                  <div>
                    <p className="font-semibold">
                      ملف #{file.id} ({file.purpose}) ·{" "}
                      {file.mimeType ?? "application/pdf"}
                    </p>
                    <p className="text-xs text-muted">
                      الحجم: {file.size ?? 0} بايت ·{" "}
                      {formatDate(file.createdAt)}
                    </p>
                  </div>
                  <Badge variant="success">{file.status}</Badge>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </PageContainer>
  );
}
