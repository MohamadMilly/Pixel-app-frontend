import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { AboutPage } from "./AboutPage";
import { PrivacyPolicyPage } from "./PrivacyPolicyPage";

describe("Static pages", () => {
  it("renders AboutPage with engineer credits matching snapshot", () => {
    const { container } = render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    );
    expect(
      screen.getByText(/مروان نويلاتي ومحمد كشول مللي/),
    ).toBeInTheDocument();
    expect(container.firstChild).toMatchSnapshot();
  });

  it("renders PrivacyPolicyPage with subscription terms and privacy policy matching snapshot", () => {
    const { container } = render(
      <MemoryRouter>
        <PrivacyPolicyPage />
      </MemoryRouter>,
    );
    expect(
      screen.getByText(/شروط الاستخدام — اشتراكات المكتبات/),
    ).toBeInTheDocument();
    expect(container.firstChild).toMatchSnapshot();
  });
});
