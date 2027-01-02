import { act, fireEvent, render, screen } from "@testing-library/react";
import { forwardRef, useImperativeHandle, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import type { Book } from "../../../shared/types/book.type";
import type { Library, LibraryMarker } from "../../../shared/types/library.type";
import { LibrariesMap } from "./LibrariesMap";
import { LibraryBookPriceDetails } from "./LibraryBookPriceDetails";
import { SelectLibraryList } from "./SelectLibraryList";

const mockLocate = vi.fn();
const mockFlyTo = vi.fn();
const mockGetZoom = vi.fn(() => 13);
const mockGetBounds = vi.fn(() => ({
  getSouth: () => 33.4,
  getNorth: () => 33.6,
  getWest: () => 36.1,
  getEast: () => 36.4,
}));

let registeredEvents: Record<string, (e?: unknown) => void> = {};

vi.mock("react-leaflet", () => ({
  MapContainer: forwardRef(function MockMapContainer(
    { children }: { children: ReactNode },
    ref,
  ) {
    useImperativeHandle(ref, () => ({
      locate: mockLocate,
    }));
    return <div data-testid="leaflet-map">{children}</div>;
  }),
  TileLayer: () => null,
  Marker: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  CircleMarker: ({ children }: { children: ReactNode }) => (
    <div data-testid="user-location-marker">{children}</div>
  ),
  Popup: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  useMapEvents: (handlers: Record<string, (e?: unknown) => void>) => {
    registeredEvents = handlers;
    return {
      locate: mockLocate,
      flyTo: mockFlyTo,
      getZoom: mockGetZoom,
      getBounds: mockGetBounds,
    };
  },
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

const sampleMarkers: LibraryMarker[] = [
  {
    id: 10,
    title: "مكتبة الأمل",
    latitude: 33.51,
    longitude: 36.27,
    price: {
      bookId: 1,
      pageCount: 100,
      pagePrice: 120,
      extraFees: 300,
      total: 12300,
    },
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

  it("renders SelectLibraryList with location and Google Maps link and triggers handleSelect", () => {
    const handleSelect = vi.fn();
    render(
      <SelectLibraryList
        book={sampleBook}
        libraries={sampleLibraries}
        selectedLibraryId={null}
        handleSelect={handleSelect}
      />,
    );

    expect(screen.getByText("دمشق")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "خرائط جوجل" })).toHaveAttribute(
      "href",
      "https://www.google.com/maps/search/?api=1&query=33.51,36.27",
    );

    fireEvent.click(screen.getByRole("button", { name: "اختيار" }));
    expect(handleSelect).toHaveBeenCalledWith(sampleLibraries[0]);
  });

  it("renders LibrariesMap with price details popup and allows selecting library", () => {
    const handleSelect = vi.fn();
    render(
      <LibrariesMap
        libraries={sampleMarkers}
        selectedId={10}
        handleSelect={handleSelect}
      />,
    );

    expect(screen.getByTestId("leaflet-map")).toBeInTheDocument();
    expect(screen.getByText("رسوم إضافية")).toBeInTheDocument();
    expect(screen.getByText("الإجمالي")).toBeInTheDocument();
    const btn = screen.getByRole("button", { name: "تم الاختيار" });
    fireEvent.click(btn);
    expect(handleSelect).toHaveBeenCalledWith(sampleMarkers[0]);
  });

  it("uses custom selectLabel when library is not selected", () => {
    render(
      <LibrariesMap
        libraries={sampleMarkers}
        selectedId={null}
        selectLabel="عرض التفاصيل"
        handleSelect={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: "عرض التفاصيل" }),
    ).toBeInTheDocument();
  });

  it("triggers map.locate on mount when autoLocate=true, flies on locationfound, and emits bounds", () => {
    const onBoundsChange = vi.fn();
    render(
      <LibrariesMap
        libraries={sampleMarkers}
        selectedId={null}
        handleSelect={vi.fn()}
        autoLocate={true}
        showLocateButton={true}
        onBoundsChange={onBoundsChange}
      />,
    );

    expect(mockLocate).toHaveBeenCalledTimes(1);
    expect(onBoundsChange).toHaveBeenCalledWith({
      minLat: 33.4,
      maxLat: 33.6,
      minLng: 36.1,
      maxLng: 36.4,
    });

    fireEvent.click(
      screen.getByRole("button", { name: "الانتقال إلى موقعي" }),
    );
    expect(mockLocate).toHaveBeenCalledTimes(2);

    const foundLatLng = { lat: 33.52, lng: 36.28 };
    act(() => {
      registeredEvents.locationfound?.({ latlng: foundLatLng });
    });
    expect(mockFlyTo).toHaveBeenCalledWith(foundLatLng, 13);

    act(() => {
      registeredEvents.moveend?.();
    });
    expect(onBoundsChange).toHaveBeenCalledTimes(2);
  });
});
