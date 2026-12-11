import { memo } from "react";
import type { Book } from "../../../shared/types/book.type";
import type { Library } from "../../../shared/types/library.type";
import { SelectLibraryItem } from "./SelectLibraryItem";

type SelectLibraryListProps = {
  libraries: Library[];
  selectedLibraryId: number | null;
  handleSelect: (libraryId: number) => void;
  book: Book;
};

export const SelectLibraryList = memo(function SelectLibraryList({
  libraries,
  selectedLibraryId,
  handleSelect,
  book,
}: SelectLibraryListProps) {
  return (
    <ul className="mx-auto w-full max-w-5xl space-y-3">
      {libraries.map((library) => (
        <SelectLibraryItem
          key={library.id}
          book={book}
          library={library}
          isSelected={library.id === selectedLibraryId}
          handleSelect={handleSelect}
        />
      ))}
    </ul>
  );
});
