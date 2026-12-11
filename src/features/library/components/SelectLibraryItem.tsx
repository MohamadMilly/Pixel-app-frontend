import { memo, useMemo } from "react";
import type { Book } from "../../../shared/types/book.type";
import type { Library } from "../../../shared/types/library.type";
import { calculateBookPrice } from "../../../shared/utils/calculateTotalBookPrice";
import { Button } from "../../../shared/components/ui/Button";
import { Collapsible } from "../../../shared/components/ui/Collapsible";
import { PriceDisplay } from "../../../shared/components/ui/PriceDisplay";
import { LibraryBookPriceDetails } from "./LibraryBookPriceDetails";
import { LibraryListItem } from "./LibraryListItem";

type SelectLibraryItemProps = {
  book: Book;
  library: Library;
  isSelected: boolean;
  handleSelect: (libraryId: number) => void;
};

export const SelectLibraryItem = memo(function SelectLibraryItem({
  book,
  library,
  isSelected,
  handleSelect,
}: SelectLibraryItemProps) {
  const totalPrice = useMemo(
    () => calculateBookPrice(book, library),
    [book, library],
  );

  return (
    <LibraryListItem library={library}>
      <Button
        aria-pressed={isSelected}
        className={
          isSelected
            ? "min-w-28"
            : "min-w-28 border border-secondary bg-background text-foreground hover:bg-secondary/50"
        }
        onClick={() => handleSelect(library.id)}
      >
        {isSelected ? "تم اختياره" : "اختيار"}
      </Button>
      <input
        name="libraryId"
        value={library.id}
        checked={isSelected}
        type="radio"
        hidden
        readOnly
      />
      <Collapsible
        className="w-full sm:min-w-72"
        contentClassName="space-y-3"
        label={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="text-muted">تفاصيل السعر</span>
            <PriceDisplay amount={totalPrice} className="text-foreground" />
          </span>
        }
      >
        <LibraryBookPriceDetails
          pagePrice={library.price?.pagePrice ?? library.pagePrice}
          pages={library.price?.pageCount ?? book.pages}
          extraFees={library.price?.extraFees ?? library.extraFees}
          totalPrice={totalPrice}
        />
      </Collapsible>
    </LibraryListItem>
  );
});
