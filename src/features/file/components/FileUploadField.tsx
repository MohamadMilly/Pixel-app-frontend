import {
  memo,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { CheckCircle2, FileText, ImageIcon, Upload, X } from "lucide-react";
import {
  filesApi,
  type FilePurpose,
  type FileView,
} from "../../../api/modules/files/filesApi";
import { cn } from "../../../lib/cn";
import { Text } from "../../../shared/components/ui/Text";
import type { UnifiedError } from "../../../shared/types/error.types";
import { to } from "../../../shared/utils/errors/to";

const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface FileUploadFieldProps {
  purpose: FilePurpose;
  label?: string;
  helperText?: string;
  existingPreviewUrl?: string | null;
  onUploaded: (file: FileView, previewUrl?: string) => void;
  onClear?: () => void;
}

export const FileUploadField = memo(function FileUploadField({
  purpose,
  label,
  helperText,
  existingPreviewUrl = null,
  onUploaded,
  onClear,
}: FileUploadFieldProps) {
  const [status, setStatus] = useState<
    "idle" | "uploading" | "verifying" | "done" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifiedFile, setVerifiedFile] = useState<FileView | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    existingPreviewUrl,
  );
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const isImage = purpose === "IMAGE";
  const accept = isImage
    ? "image/jpeg,image/png,image/webp"
    : "application/pdf";

  const processFile = async (file: File) => {
    if (isImage) {
      if (
        !IMAGE_MIME_TYPES.includes(
          file.type as (typeof IMAGE_MIME_TYPES)[number],
        )
      ) {
        setStatus("error");
        setErrorMessage("يُسمح فقط بصور JPEG أو PNG أو WebP.");
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setStatus("error");
        setErrorMessage("حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميغابايت).");
        return;
      }
    } else if (file.type !== "application/pdf") {
      setStatus("error");
      setErrorMessage("يُسمح فقط برفع ملفات PDF.");
      return;
    }

    setSelectedFileName(file.name);
    setErrorMessage(null);
    setStatus("uploading");

    let localPreview: string | undefined;
    if (isImage && typeof URL.createObjectURL === "function") {
      localPreview = URL.createObjectURL(file);
      setPreviewUrl(localPreview);
    }

    const [urlErr, targetRes] = await to<
      Awaited<ReturnType<typeof filesApi.createUploadUrl>>,
      UnifiedError
    >(filesApi.createUploadUrl({ purpose, mimeType: file.type }));

    if (urlErr || !targetRes) {
      setStatus("error");
      setErrorMessage(urlErr?.message || "تعذر الحصول على رابط الرفع.");
      return;
    }
     
    const [putErr] = await to<void, UnifiedError>(
      filesApi.uploadFileToSignedUrl(targetRes.data.uploadUrl, file),
    );
    if (putErr) {
      setStatus("error");
      setErrorMessage(putErr.message || "فشل رفع الملف إلى التخزين.");
      return;
    }

    setStatus("verifying");
    const [verifyErr, verifyRes] = await to<
      Awaited<ReturnType<typeof filesApi.verify>>,
      UnifiedError
    >(filesApi.verify(targetRes.data.fileId));

    if (verifyErr || !verifyRes) {
      setStatus("error");
      setErrorMessage(verifyErr?.message || "فشل التحقق من الملف.");
      return;
    }

    setStatus("done");
    setVerifiedFile(verifyRes.data);
    onUploaded(verifyRes.data, localPreview);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleClear = () => {
    setStatus("idle");
    setErrorMessage(null);
    setVerifiedFile(null);
    setSelectedFileName(null);
    setPreviewUrl(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    onClear?.();
  };

  const defaultLabel = isImage ? "صورة غلاف الكتاب" : "ملف الكتاب (PDF)";
  const defaultHelper = isImage
    ? "اسحب وأفلت صورة (PNG, JPG, WebP · بحد أقصى 5 ميغابايت) أو انقر للاختيار"
    : "اسحب وأفلت ملف PDF أو انقر لاختيار الملف من جهازك";

  return (
    <div
      dir="rtl"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "space-y-2.5 rounded-2xl border-2 border-dashed p-2.5 transition-colors sm:space-y-3 sm:p-4",
        isDragging
          ? "border-accent bg-neutral-surface"
          : "border-slate-300 bg-background",
      )}
    >
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <label className="flex flex-1 cursor-pointer items-center gap-2.5 sm:gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-accent sm:size-11">
            {isImage ? (
              <ImageIcon size={20} aria-hidden="true" />
            ) : (
              <Upload size={20} aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              {label ?? defaultLabel}
            </p>
            <p className="text-xs leading-snug text-muted">
              {helperText ?? defaultHelper}
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {(verifiedFile || previewUrl) && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="إزالة الملف"
            className="rounded-lg p-1.5 text-muted hover:bg-danger-surface hover:text-danger"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {isImage && previewUrl && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-secondary p-2">
          <img
            src={previewUrl}
            alt="معاينة الغلاف"
            className="mx-auto max-h-44 rounded-lg object-contain"
          />
        </div>
      )}

      {!isImage && selectedFileName && status !== "error" && (
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-secondary px-3 py-2 text-xs text-foreground">
          <FileText size={15} className="text-accent" aria-hidden="true" />
          <span className="truncate font-medium">{selectedFileName}</span>
        </div>
      )}

      {status === "uploading" && (
        <Text className="text-xs font-medium text-accent">
          جارٍ رفع {isImage ? "الصورة" : "الملف"}...
        </Text>
      )}
      {status === "verifying" && (
        <Text className="text-xs font-medium text-accent">
          جارٍ فحص {isImage ? "الصورة وتحويلها" : "الملف"} والتحقق منه...
        </Text>
      )}
      {status === "done" && verifiedFile && (
        <div className="flex items-center gap-2 text-xs font-medium text-success">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>
            تم التحقق بنجاح · معرّف: #{verifiedFile.id} (
            {verifiedFile.size ?? 0} بايت)
          </span>
        </div>
      )}
      {status === "error" && errorMessage && (
        <Text className="text-xs font-medium text-danger">{errorMessage}</Text>
      )}
    </div>
  );
});
