import { memo } from "react";
import { useForm } from "react-hook-form";
import { useFetcher } from "react-router";
import { Star } from "lucide-react";
import { Button } from "../../../shared/components/ui/Button";
import { Text } from "../../../shared/components/ui/Text";

interface RatingFormValues {
  rating: number;
}

interface RatingControlProps {
  intent: string;
  targetId: number;
  label: string;
  action?: string;
}

export const RatingControl = memo(function RatingControl({
  intent,
  targetId,
  label,
  action,
}: RatingControlProps) {
  const fetcher = useFetcher<{
    error?: string;
    outcome?: { rating: number; avgRating: number; ratingCount: number };
  }>();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RatingFormValues>({
    defaultValues: { rating: 5 },
  });

  const selected = Number(watch("rating"));
  const isSubmitting = fetcher.state !== "idle";

  const onSubmit = (values: RatingFormValues) => {
    fetcher.submit(
      {
        intent,
        targetId: String(targetId),
        rating: String(values.rating),
      },
      { method: "post", ...(action ? { action } : {}) },
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-3 rounded-xl border border-slate-200/90 bg-secondary p-3.5 sm:p-4"
      dir="rtl"
      noValidate
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="inline-flex items-center gap-1 text-sm text-accent">
          <Star size={16} className="fill-yellow-500 text-yellow-500" />
          {selected} / 5
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label={label}
          className="rounded-lg border border-slate-300/90 bg-background px-3 py-2 text-sm text-foreground focus-visible:border-accent focus-visible:outline-none"
          {...register("rating", {
            required: "التقييم مطلوب",
            valueAsNumber: true,
            min: { value: 1, message: "الحد الأدنى 1" },
            max: { value: 5, message: "الحد الأقصى 5" },
          })}
        >
          <option value={5}>5 - ممتاز</option>
          <option value={4}>4 - جيد جداً</option>
          <option value={3}>3 - جيد</option>
          <option value={2}>2 - مقبول</option>
          <option value={1}>1 - ضعيف</option>
        </select>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "جارٍ الإرسال..." : "إرسال التقييم"}
        </Button>
      </div>

      {errors.rating && (
        <p className="text-xs text-danger">{errors.rating.message}</p>
      )}
      {fetcher.data?.error && (
        <Text className="text-xs text-danger">{fetcher.data.error}</Text>
      )}
      {fetcher.data?.outcome && (
        <Text className="text-xs text-success">
          تم تسجيل تقييمك ({fetcher.data.outcome.rating} من 5) · المتوسط الحالي{" "}
          {fetcher.data.outcome.avgRating.toFixed(1)} (
          {fetcher.data.outcome.ratingCount})
        </Text>
      )}
    </form>
  );
});
