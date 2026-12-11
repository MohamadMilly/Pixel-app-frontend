import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { AccountRow } from "./AccountRow";

describe("AccountRow", () => {
  it("renders account metadata and action buttons", () => {
    render(
      <MemoryRouter>
        <AccountRow
          account={{
            id: 4,
            username: "lib_owner",
            firstname: "سالم",
            lastname: "علي",
            role: "LIBRARY",
            status: "ACTIVE",
            createdAt: "2026-01-01T00:00:00Z",
            profileId: 2,
            library: { id: 2, title: "مكتبة النور" },
          }}
          detailTo="/admin/accounts/4"
          actions={<button type="button">حظر</button>}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("lib_owner")).toBeInTheDocument();
    expect(screen.getByText("ACTIVE")).toBeInTheDocument();
    expect(screen.getByText(/مكتبة النور/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "حظر" })).toBeInTheDocument();
  });
});
