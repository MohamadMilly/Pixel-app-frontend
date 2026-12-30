import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedCallback, useDebouncedValue } from "./useDebounce";

describe("useDebounce hooks", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("useDebouncedCallback delays execution and collapses rapid calls", () => {
    const spy = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(spy, 300));

    act(() => {
      result.current.debounced("first");
      vi.advanceTimersByTime(150);
      result.current.debounced("second");
      vi.advanceTimersByTime(150);
      result.current.debounced("third");
    });

    expect(spy).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("third");
  });

  it("useDebouncedCallback.cancel prevents pending execution and cleans up on unmount", () => {
    const spy = vi.fn();
    const { result, unmount } = renderHook(() => useDebouncedCallback(spy, 300));

    act(() => {
      result.current.debounced("a");
      result.current.cancel();
      vi.advanceTimersByTime(400);
    });
    expect(spy).not.toHaveBeenCalled();

    act(() => {
      result.current.debounced("b");
    });
    unmount();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(spy).not.toHaveBeenCalled();
  });

  it("useDebouncedValue updates only after delayMs", () => {
    const { result, rerender } = renderHook(
      ({ val }: { val: string }) => useDebouncedValue(val, 250),
      { initialProps: { val: "initial" } },
    );

    expect(result.current).toBe("initial");

    rerender({ val: "updated" });
    expect(result.current).toBe("initial");

    act(() => {
      vi.advanceTimersByTime(250);
    });

    expect(result.current).toBe("updated");
  });
});
