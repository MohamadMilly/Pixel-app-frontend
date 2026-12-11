import { render, screen } from "@testing-library/react";
import { BookOpen } from "lucide-react";
import { describe, expect, it } from "vitest";
import { LoadingPage } from "../LoadingPage";
import { PageContainer } from "./PageContainer";
import { PageTitle } from "./PageTitle";

describe("Layout components", () => {
  it("renders PageContainer and PageTitle matching snapshot", () => {
    const { container } = render(
      <PageContainer>
        <PageTitle Icon={BookOpen} title="قائمة الكتب" />
        <p>محتوى</p>
      </PageContainer>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "قائمة الكتب",
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it("renders LoadingPage matching snapshot", () => {
    const { container } = render(<LoadingPage />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(container.firstChild).toMatchSnapshot();
  });
});
