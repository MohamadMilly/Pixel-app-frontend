import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import {
  LANDING_ENGINEERS,
  LANDING_MANAGEMENT,
  LANDING_STRATEGIC_GOALS,
  LANDING_SUBJECTS,
  LANDING_VALUES,
} from "../../features/landing/components/landingData";
import type { AccountView } from "../../shared/types/account.types";
import { BooksListRedirect } from "../public/BooksListRedirect";
import { LandingPage } from "./LandingPage";

function renderLanding(account: AccountView | null = null) {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <Outlet context={{ account }} />,
        children: [
          { index: true, element: <BooksListRedirect /> },
          { path: "landing", element: <LandingPage /> },
          { path: "bookslist", element: <div>صفحة الكتب</div> },
        ],
      },
    ],
    { initialEntries: ["/landing"] },
  );

  return render(<RouterProvider router={router} />);
}

describe("LandingPage", () => {
  it("renders all accurate Pixel Educational Team content and footer engineer GitHub links", async () => {
    renderLanding(null);

    expect(
      await screen.findByRole("heading", { level: 1, name: "فريق بكسل التعليمي" }),
    ).toBeInTheDocument();
    expect(screen.getByAltText("شعار فريق بكسل")).toBeInTheDocument();
    expect(screen.getByText("Pixel Educational Team")).toBeInTheDocument();
    expect(
      screen.getByText("أكبر تجمع لطلاب البكالوريا في سوريا ✦"),
    ).toBeInTheDocument();

    for (const subject of LANDING_SUBJECTS) {
      expect(screen.getByText(subject.name)).toBeInTheDocument();
      expect(screen.getAllByText(subject.teacher).length).toBeGreaterThan(0);
    }

    for (const value of LANDING_VALUES) {
      expect(screen.getByText(value.title)).toBeInTheDocument();
    }

    for (const goal of LANDING_STRATEGIC_GOALS) {
      expect(screen.getByText(goal)).toBeInTheDocument();
    }

    for (const member of LANDING_MANAGEMENT) {
      expect(screen.getAllByText(member.name).length).toBeGreaterThan(0);
      expect(screen.getAllByText(member.role).length).toBeGreaterThan(0);
    }
    expect(screen.queryByText("المدير التنفيذي")).not.toBeInTheDocument();
    expect(screen.queryByText("المتحدث الرسمي")).not.toBeInTheDocument();

    for (const engineer of LANDING_ENGINEERS) {
      const link = screen.getByRole("link", { name: engineer.name });
      expect(link).toHaveAttribute("href", engineer.githubUrl);
    }
  });

  it("toggles mobile drawer menu via button and Escape key", async () => {
    renderLanding(null);

    const openBtn = await screen.findByRole("button", { name: "فتح القائمة" });
    expect(openBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(openBtn);
    expect(
      screen.getByRole("button", { name: "إغلاق القائمة" }),
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: "فتح القائمة" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});

describe("BooksListRedirect", () => {
  it("routes unauthenticated users at / to /landing", async () => {
    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: <Outlet context={{ account: null }} />,
          children: [
            { index: true, element: <BooksListRedirect /> },
            { path: "landing", element: <div>Landing Target</div> },
            { path: "bookslist", element: <div>Books Target</div> },
          ],
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);
    expect(await screen.findByText("Landing Target")).toBeInTheDocument();
  });

  it("routes signed-in users at / to /bookslist", async () => {
    const signedInAccount: AccountView = {
      accountId: 1,
      profileId: 1,
      username: "student1",
      firstname: "سالم",
      lastname: null,
      role: "USER",
      status: "ACTIVE",
      createdAt: new Date(),
    };

    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: <Outlet context={{ account: signedInAccount }} />,
          children: [
            { index: true, element: <BooksListRedirect /> },
            { path: "landing", element: <div>Landing Target</div> },
            { path: "bookslist", element: <div>Books Target</div> },
          ],
        },
      ],
      { initialEntries: ["/"] },
    );

    render(<RouterProvider router={router} />);
    expect(await screen.findByText("Books Target")).toBeInTheDocument();
  });
});
