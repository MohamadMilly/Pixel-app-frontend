import { memo } from "react";
import type { BoundingBox } from "../../../api/modules/libraries/librariesApi";
import { Heading } from "../../../shared/components/ui/Heading";
import { Spinner } from "../../../shared/components/ui/Spinner";
import { Text } from "../../../shared/components/ui/Text";
import type { LibraryMarker } from "../../../shared/types/library.type";
import { LibrariesMap } from "./LibrariesMap";

interface LibrariesMapSectionProps {
  ariaLabel?: string;
  title?: string;
  markers: LibraryMarker[];
  isLoading: boolean;
  error?: string;
  truncated: boolean;
  selectedId: number | null;
  handleSelect: (library: LibraryMarker) => void;
  selectLabel?: string;
  autoLocate?: boolean;
  showLocateButton?: boolean;
  onBoundsChange: (bounds: BoundingBox) => void;
}

export const LibrariesMapSection = memo(function LibrariesMapSection({
  ariaLabel = "مواقع المكتبات",
  title = "الخريطة التفاعلية للمكتبات",
  markers,
  isLoading,
  error,
  truncated,
  selectedId,
  handleSelect,
  selectLabel,
  autoLocate = true,
  showLocateButton = true,
  onBoundsChange,
}: LibrariesMapSectionProps) {
  return (
    <section aria-label={ariaLabel} className="mb-8 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading level={2} className="text-lg">
          {title}
        </Heading>
        {isLoading && <Spinner label="جارٍ تحديث الخريطة..." />}
      </div>

      <LibrariesMap
        libraries={markers}
        selectedId={selectedId}
        handleSelect={handleSelect}
        selectLabel={selectLabel}
        autoLocate={autoLocate}
        showLocateButton={showLocateButton}
        onBoundsChange={onBoundsChange}
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}
      {truncated && (
        <Text className="text-xs text-muted">
          يتم عرض جزء من المكتبات في هذا النطاق، قرّب الخريطة لعرض المزيد.
        </Text>
      )}
    </section>
  );
});
