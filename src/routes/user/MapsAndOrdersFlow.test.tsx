import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { forwardRef, useImperativeHandle, type ReactNode } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { booksApi } from "../../api/modules/books/booksApi";
import { librariesApi } from "../../api/modules/libraries/librariesApi";
import { ratingsApi } from "../../api/modules/ratings/ratingsApi";
import { librariesMapLoader } from "../../features/library";
import { LibrarySignupPage } from "../auth/LibrarySignupPage";
import { LibrariesListPage, librariesListLoader } from "./LibrariesListPage";
import { LibraryDetailsPage, libraryDetailsLoader } from "./LibraryDetailsPage";
import { PlaceOrderPage, placeOrderLoader } from "./PlaceOrderPage";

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

describe("Maps, auto-location, and PlaceOrderPage flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    registeredEvents = {};
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders Google Maps link with library coordinates on LibraryDetailsPage", async () => {
    vi.spyOn(librariesApi, "getById").mockResolvedValue({
      success: true,
      data: {
        id: 7,
        title: "مكتبة الشام",
        location: "دمشق - المزة",
        latitude: 33.5012,
        longitude: 36.2456,
        pagePrice: 100,
        extraFees: 500,
      },
    });
    vi.spyOn(ratingsApi, "listLibraryRatings").mockResolvedValue({
      success: true,
      data: [],
      pageInfo: { limit: 20, hasNextPage: false, nextCursor: null },
    });

    const router = createMemoryRouter(
      [
        {
          path: "/user/libraries/:libraryId",
          loader: libraryDetailsLoader,
          element: <LibraryDetailsPage />,
        },
      ],
      { initialEntries: ["/user/libraries/7"] },
    );

    render(<RouterProvider router={router} />);

    const link = await screen.findByRole("link", {
      name: /فتح الموقع في خرائط جوجل/,
    });
    expect(link).toHaveAttribute(
      "href",
      "https://www.google.com/maps/search/?api=1&query=33.5012,36.2456",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(mockLocate).not.toHaveBeenCalled();
  });

  it("auto-locates on mount and updates latitude/longitude in LibrarySignupPage", async () => {
    const router = createMemoryRouter(
      [
        {
          path: "/auth/signup/library",
          element: <LibrarySignupPage />,
        },
      ],
      { initialEntries: ["/auth/signup/library"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(mockLocate).toHaveBeenCalledTimes(1);
    });

    act(() => {
      registeredEvents.locationfound?.({
        latlng: { lat: 36.202104, lng: 37.13426 },
      });
    });

    expect(mockFlyTo).toHaveBeenCalledWith(
      { lat: 36.202104, lng: 37.13426 },
      13,
    );
    expect(screen.getByLabelText("خط العرض (Latitude)")).toHaveValue(36.202104);
    expect(screen.getByLabelText("خط الطول (Longitude)")).toHaveValue(37.13426);
  });

  it("PlaceOrderPage keeps list paginated/searchable independently and debounces map getMap via useFetcher", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    vi.spyOn(booksApi, "getById").mockResolvedValue({
      success: true,
      data: {
        id: 1,
        title: "هندسة البرمجيات",
        pages: 150,
        thumbnailUrl: null,
        avgRating: 4.5,
        ratingCount: 3,
        categories: [],
        hasFile: true,
      },
    });
    const listSpy = vi.spyOn(librariesApi, "list").mockResolvedValue({
      success: true,
      data: [
        {
          id: 21,
          title: "مكتبة القائمة",
          location: "دمشق",
          latitude: 33.51,
          longitude: 36.27,
          pagePrice: 100,
          extraFees: 200,
        },
      ],
      pageInfo: { limit: 20, hasNextPage: false, nextCursor: null },
    });
    const mapSpy = vi.spyOn(librariesApi, "getMap").mockResolvedValue({
      success: true,
      data: {
        markers: [
          {
            id: 99,
            title: "مكتبة الخريطة",
            latitude: 33.52,
            longitude: 36.28,
            price: {
              bookId: 1,
              pageCount: 150,
              pagePrice: 80,
              extraFees: 100,
              total: 12100,
            },
          },
        ],
        count: 1,
        truncated: false,
        boundingBoxClamped: false,
        effectiveBoundingBox: {
          minLat: 33.4,
          maxLat: 33.6,
          minLng: 36.1,
          maxLng: 36.4,
        },
      },
    });

    const router = createMemoryRouter(
      [
        {
          path: "/user/bookslist/:bookId/order",
          loader: placeOrderLoader,
          element: <PlaceOrderPage />,
        },
        {
          path: "/user/libraries/map",
          loader: librariesMapLoader,
        },
      ],
      { initialEntries: ["/user/bookslist/1/order"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(screen.getByText("مكتبة القائمة")).toBeInTheDocument();
    });
   
    // Independent note is shown, and autoLocate triggers on mount when URL has no bounds
    expect(
      screen.getByText(/يمكنك العثور على المكتبات عبر استكشاف الخريطة/),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(mockLocate).toHaveBeenCalledTimes(1);
    });
    expect(listSpy).toHaveBeenCalledWith(
      expect.objectContaining({ bookId: 1, limit: 20 }),
    );

    // Map scroll/move debounces getMap requests
    act(() => {
      registeredEvents.moveend?.();
      vi.advanceTimersByTime(250);
      registeredEvents.moveend?.();
    });
    expect(mapSpy).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(550);
    });

    await waitFor(() => {
      expect(mapSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText("مكتبة الخريطة")).toBeInTheDocument();
    });

    // Map bounds fetching relies solely on useFetcher without mutating browser URL
    expect(window.location.search).toBe("");

    // Selecting from map popup updates the selected library object directly
    const mapChooseButtons = screen.getAllByRole("button", { name: "اختيار" });
    fireEvent.click(mapChooseButtons[0]);
    expect(screen.getAllByText("مكتبة الخريطة").length).toBeGreaterThanOrEqual(
      2,
    );
    expect(
      screen.getByRole("button", { name: "تأكيد الطلب" }),
    ).toBeEnabled();

    // User can manually trigger "الانتقال إلى موقعي" at any time
    fireEvent.click(
      screen.getByRole("button", { name: "الانتقال إلى موقعي" }),
    );
    expect(mockLocate).toHaveBeenCalledTimes(2);

    // Selecting from the list displays the library title and location in the summary
    const listChooseButtons = screen.getAllByRole("button", { name: "اختيار" });
    fireEvent.click(listChooseButtons[listChooseButtons.length - 1]);
    expect(screen.getByText(/— دمشق/)).toBeInTheDocument();
  });

  it("LibrariesListPage dynamically updates map on scroll via useLibrariesMap even when list is empty", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    const listSpy = vi.spyOn(librariesApi, "list").mockResolvedValue({
      success: true,
      data: [],
      pageInfo: { limit: 20, hasNextPage: false, nextCursor: null },
    });
    const mapSpy = vi.spyOn(librariesApi, "getMap").mockResolvedValue({
      success: true,
      data: {
        markers: [
          {
            id: 55,
            title: "مكتبة الحرية",
            latitude: 33.52,
            longitude: 36.28,
          },
        ],
        count: 1,
        truncated: false,
        boundingBoxClamped: false,
        effectiveBoundingBox: {
          minLat: 33.4,
          maxLat: 33.6,
          minLng: 36.1,
          maxLng: 36.4,
        },
      },
    });

    const router = createMemoryRouter(
      [
        {
          path: "/user/libraries",
          loader: librariesListLoader,
          element: <LibrariesListPage />,
        },
        {
          path: "/user/libraries/map",
          loader: librariesMapLoader,
        },
        {
          path: "/user/libraries/:libraryId",
          element: <div>صفحة تفاصيل المكتبة</div>,
        },
      ],
      { initialEntries: ["/user/libraries"] },
    );

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(
        screen.getByText("لا توجد مكتبات مطابقة حالياً."),
      ).toBeInTheDocument();
    });

    // Loader does not call getMap; map remains mounted and auto-locates
    expect(listSpy).toHaveBeenCalledTimes(1);
    expect(mapSpy).not.toHaveBeenCalled();
    expect(screen.getByTestId("leaflet-map")).toBeInTheDocument();
    expect(
      screen.getByText(/يمكنك العثور على المكتبات عبر استكشاف الخريطة/),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(mockLocate).toHaveBeenCalledTimes(1);
    });

    act(() => {
      registeredEvents.moveend?.();
    });

    await act(async () => {
      vi.advanceTimersByTime(550);
    });

    await waitFor(() => {
      expect(mapSpy).toHaveBeenCalledWith({
        minLat: 33.4,
        maxLat: 33.6,
        minLng: 36.1,
        maxLng: 36.4,
      });
      expect(screen.getByText("مكتبة الحرية")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "عرض التفاصيل" }));
    await waitFor(() => {
      expect(screen.getByText("صفحة تفاصيل المكتبة")).toBeInTheDocument();
    });
  });
});
