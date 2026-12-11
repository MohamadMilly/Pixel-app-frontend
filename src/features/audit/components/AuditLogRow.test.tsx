import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuditLogRow } from "./AuditLogRow";

describe("AuditLogRow", () => {
  it("renders audit log event and metadata JSON", () => {
    render(
      <AuditLogRow
        log={{
          id: 99,
          action: "account.banned",
          actorAccountId: 1,
          actorRole: "ADMIN",
          targetType: "Account",
          targetId: "5",
          metadata: { reason: "spam" },
          ip: "127.0.0.1",
          createdAt: "2026-01-05T12:00:00Z",
        }}
      />,
    );

    expect(screen.getByText("account.banned")).toBeInTheDocument();
    expect(screen.getByText(/spam/)).toBeInTheDocument();
  });
});
