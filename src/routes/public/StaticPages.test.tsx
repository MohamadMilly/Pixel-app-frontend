import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { PrivacyPolicyPage } from "./PrivacyPolicyPage";

describe("Static pages", () => {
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
