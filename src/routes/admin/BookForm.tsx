import { useState } from "react";
import { useForm } from "react-hook-form";
import { useActionData, useNavigation, useSubmit } from "react-router";
import type { CategoryView } from "../../api/modules/categories/categoriesApi";
import type { FileView } from "../../api/modules/files/filesApi";
import { FileUploadField } from "../../features/file";
import { cn } from "../../lib/cn";
import { Button } from "../../shared/components/ui/Button";
import { Input } from "../../shared/components/ui/Input";
import { Text } from "../../shared/components/ui/Text";

interface BookFormValues {
  title: string;
  pages: number;
  thumbnailUrl: string;
  thumbnailFileId: number;
  fileId: number;
}

interface BookFormProps {
  categories: CategoryView[];
  defaultValues?: {
    title: string;
    pages: number;
    thumbnailUrl: string;
    fileId: number;
    categoryIds: number[];
  };
  submitLabel: string;
  requireFile?: boolean;
}

export function BookForm({
  categories,
  defaultValues,
  submitLabel,
  requireFile = true,
}: BookFormProps) {
  const [coverMode, setCoverMode] = useState<"upload" | "url">(
    defaultValues?.thumbnailUrl ? "url" : "upload",
  );

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<BookFormValues>({
    defaultValues: {
      title: defaultValues?.title ?? "",
      pages: defaultValues?.pages ?? 100,
      thumbnailUrl: defaultValues?.thumbnailUrl ?? "",
      thumbnailFileId: 0,
      fileId: defaultValues?.fileId ?? 0,
    },
  });

  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>(
    defaultValues?.categoryIds ?? [],
  );
  const submit = useSubmit();
  const actionData = useActionData<{ error?: string } | undefined>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const toggleCategory = (id: number) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const handlePdfUploaded = (file: FileView) => {
    setValue("fileId", file.id, { shouldValidate: true });
    clearErrors("fileId");
  };

  const handlePdfCleared = () => {
    setValue("fileId", defaultValues?.fileId ?? 0, { shouldValidate: true });
  };

  const handleImageUploaded = (file: FileView) => {
    setValue("thumbnailFileId", file.id, { shouldValidate: true });
    setValue("thumbnailUrl", "");
  };

  const handleImageCleared = () => {
    setValue("thumbnailFileId", 0);
  };

  const handleModeSwitch = (mode: "upload" | "url") => {
    setCoverMode(mode);
    if (mode === "upload") {
      setValue("thumbnailUrl", "");
    } else {
      setValue("thumbnailFileId", 0);
    }
  };

  const onSubmit = (data: BookFormValues) => {
    submit(
      {
        title: data.title,
        pages: String(data.pages),
        thumbnailUrl: coverMode === "url" ? data.thumbnailUrl.trim() : "",
        thumbnailFileId:
          coverMode === "upload" && data.thumbnailFileId > 0
            ? String(data.thumbnailFileId)
            : "",
        fileId: String(data.fileId),
        categoryIds: JSON.stringify(selectedCategoryIds),
      },
      { method: "post" },
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-slate-200/90 bg-secondary p-3.5 shadow-xs sm:space-y-6 sm:p-8"
      noValidate
    >
      {actionData?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}

      <input
        type="hidden"
        {...register("fileId", {
          valueAsNumber: true,
          validate: (val) =>
            !requireFile || (Number.isInteger(val) && val > 0)
              ? true
              : "يرجى رفع ملف PDF والتحقق منه أولاً",
        })}
      />
      <input
        type="hidden"
        {...register("thumbnailFileId", { valueAsNumber: true })}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="title" className="block text-sm font-medium">
            عنوان الكتاب
          </label>
          <Input
            id="title"
            placeholder="مثال: أساسيات هندسة البرمجيات"
            {...register("title", {
              required: "العنوان مطلوب",
              minLength: { value: 1, message: "العنوان مطلوب" },
              maxLength: { value: 200, message: "الحد الأقصى 200 حرف" },
            })}
          />
          {errors.title && (
            <p className="text-xs text-danger">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pages" className="block text-sm font-medium">
            عدد الصفحات
          </label>
          <Input
            id="pages"
            type="number"
            {...register("pages", {
              required: "عدد الصفحات مطلوب",
              valueAsNumber: true,
              min: { value: 1, message: "صفحة واحدة على الأقل" },
              max: { value: 100000, message: "الحد الأقصى 100,000 صفحة" },
            })}
          />
          {errors.pages && (
            <p className="text-xs text-danger">{errors.pages.message}</p>
          )}
        </div>
      </div>

      {/* PDF Upload (auto-populates hidden fileId state) */}
      <div className="space-y-2">
        <FileUploadField
          purpose="FILE"
          label={
            requireFile
              ? "ملف الكتاب (PDF) *"
              : "استبدال ملف الكتاب (PDF - اختياري)"
          }
          onUploaded={handlePdfUploaded}
          onClear={handlePdfCleared}
        />
        {errors.fileId && (
          <p className="text-xs font-medium text-danger">
            {errors.fileId.message}
          </p>
        )}
      </div>

      {/* Thumbnail Cover (Upload IMAGE or external URL, never both) */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-background/80 p-2.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-foreground">
            غلاف الكتاب (اختياري)
          </span>
          <div className="inline-flex rounded-xl border border-slate-200 bg-secondary p-1 text-xs">
            <button
              type="button"
              onClick={() => handleModeSwitch("upload")}
              className={cn(
                "rounded-lg px-3 py-1 font-medium transition-colors",
                coverMode === "upload"
                  ? "bg-accent text-on-accent"
                  : "text-muted hover:text-foreground",
              )}
            >
              رفع صورة غلاف
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("url")}
              className={cn(
                "rounded-lg px-3 py-1 font-medium transition-colors",
                coverMode === "url"
                  ? "bg-accent text-on-accent"
                  : "text-muted hover:text-foreground",
              )}
            >
              رابط صورة خارجي
            </button>
          </div>
        </div>

        {coverMode === "upload" ? (
          <FileUploadField
            purpose="IMAGE"
            existingPreviewUrl={defaultValues?.thumbnailUrl || null}
            onUploaded={handleImageUploaded}
            onClear={handleImageCleared}
          />
        ) : (
          <div className="space-y-1.5">
            <Input
              id="thumbnailUrl"
              type="url"
              aria-label="رابط صورة الغلاف"
              placeholder="https://example.com/cover.jpg"
              {...register("thumbnailUrl", {
                maxLength: { value: 2048, message: "الرابط طويل جداً" },
              })}
            />
            {errors.thumbnailUrl && (
              <p className="text-xs text-danger">
                {errors.thumbnailUrl.message}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-2">
        <span className="block text-sm font-medium">التصنيفات</span>
        {categories.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const checked = selectedCategoryIds.includes(cat.id);
              return (
                <label
                  key={cat.id}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                    checked
                      ? "border-accent bg-accent/10 font-medium text-accent"
                      : "border-slate-200 bg-background text-foreground hover:bg-neutral-surface",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.id)}
                    className="sr-only"
                  />
                  {cat.name}
                </label>
              );
            })}
          </div>
        ) : (
          <Text className="text-xs text-muted">لا توجد تصنيفات متاحة.</Text>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full px-6 py-2.5 sm:w-auto">
        {isSubmitting ? "جارٍ الحفظ..." : submitLabel}
      </Button>
    </form>
  );
}
