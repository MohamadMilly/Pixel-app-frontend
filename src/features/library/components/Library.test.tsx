import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import type { Book } from "../../../shared/types/book.type";
import type { Library } from "../../../shared/types/library.type";
import { LibrariesMap } from "./LibrariesMap";
import { LibraryBookPriceDetails } from "./LibraryBookPriceDetails";
import { SelectLibraryList } from "./SelectLibraryList";

vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }: { children: ReactNode }) => (
    <div data-testid="leaflet-map">{children}</div>
  ),
  TileLayer: () => null,
  Marker: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Popup: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const sampleBook: Book = {
  id: 1,
  title: "كتاب تجريبي",
  pages: 100,
  thumbnailUrl: null,
  avgRating: 4.5,
  ratingCount: 4,
  categories: [],
  hasFile: true,
};

const sampleLibraries: Library[] = [
  {
    id: 10,
    title: "مكتبة الأمل",
    location: "دمشق",
    latitude: 33.51,
    longitude: 36.27,
    pagePrice: 100,
    extraFees: 500,
    avgRating: 4.8,
  },
];

describe("Library feature components", () => {
  it("renders LibraryBookPriceDetails", () => {
    render(
      <LibraryBookPriceDetails
        pagePrice={100}
        pages={100}
        extraFees={500}
        totalPrice={10500}
      />,
    );
    expect(screen.getByText("رسوم إضافية")).toBeInTheDocument();
    expect(screen.getByText("الإجمالي")).toBeInTheDocument();
  });

  it("renders SelectLibraryList and triggers handleSelect", () => {
    const handleSelect = vi.fn();
    render(
      <SelectLibraryList
        book={sampleBook}
        libraries={sampleLibraries}
        selectedLibraryId={null}
        handleSelect={handleSelect}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "اختيار" }));
    expect(handleSelect).toHaveBeenCalledWith(10);
  });

  it("renders LibrariesMap and allows selecting library from marker popup", () => {
    const handleSelect = vi.fn();
    render(
      <LibrariesMap
        libraries={sampleLibraries}
        selectedId={10}
        handleSelect={handleSelect}
      />,
    );

    expect(screen.getByTestId("leaflet-map")).toBeInTheDocument();
    const btn = screen.getByRole("button", { name: "تم الاختيار" });
    fireEvent.click(btn);
    expect(handleSelect).toHaveBeenCalledWith(10);
  });
});
