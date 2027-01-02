import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { librariesApi } from "../../../api/modules/libraries/librariesApi";
import { librariesMapLoader } from "../loaders/librariesMapLoader";
import { useLibrariesMap } from "./useLibrariesMap";

function HookHarness({ bookId }: { bookId?: number }) {
  const { markers, isLoading, error, truncated, onBoundsChange } =
    useLibrariesMap({ bookId, debounceMs: 250 });

  return (
    <div>
      <button
        type="button"
        onClick={() =>
          onBoundsChange({
            minLat: 33.4,
            maxLat: 33.6,
            minLng: 36.1,
            maxLng: 36.4,
          })
        }
      >
        move
      </button>
      {isLoading && <span>loading</span>}
      {error && <span role="alert">{error}</span>}
      {truncated && <span>truncated</span>}
      <ul>
        {markers.map((m) => (
          <li key={m.id}>{m.title}</li>
        ))}
      </ul>
    </div>
  );
}

describe("useLibrariesMap", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("debounces bounds fetches via useFetcher and passes optional bookId", async () => {
    const getMapSpy = vi.spyOn(librariesApi, "getMap").mockResolvedValue({
      success: true,
      data: {
        markers: [{ id: 5, title: "مكتبة النور", latitude: 33.5, longitude: 36.2 }],
        count: 1,
        truncated: true,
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
        { path: "/", element: <HookHarness bookId={12} /> },
        { path: "/user/libraries/map", loader: librariesMapLoader },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);

    const btn = await screen.findByRole("button", { name: "move" });
    fireEvent.click(btn);
    fireEvent.click(btn);

    expect(getMapSpy).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(getMapSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText("مكتبة النور")).toBeInTheDocument();
    });

    expect(getMapSpy).toHaveBeenCalledWith({
      minLat: 33.4,
      maxLat: 33.6,
      minLng: 36.1,
      maxLng: 36.4,
      bookId: 12,
    });
    expect(screen.getByText("truncated")).toBeInTheDocument();
  });

  it("exposes error state when getMap fails and omits bookId when undefined", async () => {
    const getMapSpy = vi
      .spyOn(librariesApi, "getMap")
      .mockRejectedValue(new Error("تعذر الاتصال"));

    const router = createMemoryRouter(
      [
        { path: "/", element: <HookHarness /> },
        { path: "/user/libraries/map", loader: librariesMapLoader },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);

    const btn = await screen.findByRole("button", { name: "move" });
    fireEvent.click(btn);

    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("تعذر الاتصال");
    });

    expect(getMapSpy).toHaveBeenCalledWith({
      minLat: 33.4,
      maxLat: 33.6,
      minLng: 36.1,
      maxLng: 36.4,
    });
  });
});
