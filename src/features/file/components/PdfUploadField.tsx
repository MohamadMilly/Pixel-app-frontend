import { memo } from "react";
import type { FileView } from "../../../api/modules/files/filesApi";
import { FileUploadField } from "./FileUploadField";

interface PdfUploadFieldProps {
  onUploaded: (file: FileView) => void;
  onClear?: () => void;
}

export const PdfUploadField = memo(function PdfUploadField({
  onUploaded,
  onClear,
}: PdfUploadFieldProps) {
  return (
    <FileUploadField
      purpose="FILE"
      label="رفع ملف الكتاب (PDF)"
      helperText="اسحب وأفلت ملف PDF أو انقر لاختياره — سيتم التحقق منه تلقائياً."
      onUploaded={(file) => onUploaded(file)}
      onClear={onClear}
    />
  );
});
