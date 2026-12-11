import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppNavLink } from "./AppNavLink";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Collapsible } from "./Collapsible";
import { Heading } from "./Heading";
import { Image } from "./Image";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { Input } from "./Input";
import { PriceDisplay } from "./PriceDisplay";
import { Rating } from "./Rating";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { TextLink } from "./TextLink";

describe("UI Primitives", () => {
  it("renders Button variants and handles clicks", () => {
    const onClick = vi.fn();
    render(
      <Button variant="danger" onClick={onClick}>
        حذف
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "حذف" });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(btn).toMatchSnapshot();
  });

  it("renders Badge variants accurately", () => {
    const { container } = render(<Badge variant="success">نشط</Badge>);
    expect(screen.getByText("نشط")).toBeInTheDocument();
    expect(container.firstChild).toMatchSnapshot();
  });

  it("renders Heading and Text components", () => {
    const { container } = render(
      <div>
        <Heading level={2}>عنوان</Heading>
        <Text>نص وصفي</Text>
      </div>,
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "عنوان",
    );
    expect(screen.getByText("نص وصفي")).toBeInTheDocument();
    expect(container.firstChild).toMatchSnapshot();
  });

  it("renders Input and updates value", () => {
    render(<Input aria-label="بحث" placeholder="ابحث" />);
    const input = screen.getByLabelText("بحث") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "كتاب" } });
    expect(input.value).toBe("كتاب");
  });

  it("renders Spinner with accessible status", () => {
    const { container } = render(<Spinner label="جار التحميل" />);
    expect(screen.getByRole("status")).toHaveTextContent("جار التحميل");
    expect(container.firstChild).toMatchSnapshot();
  });

  it("renders Rating and PriceDisplay", () => {
    render(
      <div>
        <Rating rating={4.5} />
        <PriceDisplay amount={2500} />
      </div>,
    );
    expect(screen.getByLabelText("التقييم 4.5 من 5")).toBeInTheDocument();
  });

  it("renders Image and ImagePlaceholder", () => {
    render(
      <div>
        <Image src="https://example.com/a.jpg" alt="غلاف" />
        <ImagePlaceholder />
      </div>,
    );
    expect(screen.getByAltText("غلاف")).toBeInTheDocument();
  });

  it("toggles Collapsible content on click", () => {
    render(
      <Collapsible label="تفاصيل">
        <p>محتوى مخفي</p>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: /تفاصيل/i });
    fireEvent.click(trigger);
    expect(screen.getByText("محتوى مخفي")).toBeVisible();
  });

  it("renders TextLink and AppNavLink inside router", () => {
    render(
      <MemoryRouter initialEntries={["/bookslist"]}>
        <TextLink to="/about">حول</TextLink>
        <AppNavLink to="/bookslist">الكتب</AppNavLink>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "حول" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(screen.getByRole("link", { name: "الكتب" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
