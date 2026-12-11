import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  type ActionFunctionArgs,
} from "react-router";
import { describe, expect, it, vi } from "vitest";
import { filesApi } from "../../api/modules/files/filesApi";
import { BookForm } from "./BookForm";

vi.mock("../../api/modules/files/filesApi", () => ({
  filesApi: {
    createUploadUrl: vi.fn(),
    uploadFileToSignedUrl: vi.fn(),
    verify: vi.fn(),
  },
}));

describe("BookForm automatic fileId & thumbnailFileId handling", () => {
  it("does not expose manual fileId input, requires uploaded PDF, and auto-binds fileId + thumbnailFileId on submit", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:thumb");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);

    vi.mocked(filesApi.createUploadUrl)
      .mockResolvedValueOnce({
        success: true,
        data: {
          fileId: 41,
          purpose: "FILE",
          path: "files/41.pdf",
          uploadUrl: "https://upload.example.com/41",
          token: null,
          expiresIn: 600,
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          fileId: 42,
          purpose: "IMAGE",
          path: "images/42.webp",
          uploadUrl: "https://upload.example.com/42",
          token: null,
          expiresIn: 600,
        },
      });
    vi.mocked(filesApi.uploadFileToSignedUrl).mockResolvedValue(undefined);
    vi.mocked(filesApi.verify)
      .mockResolvedValueOnce({
        success: true,
        data: {
          id: 41,
          purpose: "FILE",
          status: "CHECKED",
          mimeType: "application/pdf",
          size: 2048,
          createdAt: "2026-01-01T00:00:00Z",
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          id: 42,
          purpose: "IMAGE",
          status: "CHECKED",
          mimeType: "image/webp",
          size: 512,
          createdAt: "2026-01-01T00:00:00Z",
        },
      });

    const submitted: Record<string, string>[] = [];
    const router = createMemoryRouter(
      [
        {
          path: "/",
          action: async ({ request }: ActionFunctionArgs) => {
            const fd = await request.formData();
            const entry: Record<string, string> = {};
            fd.forEach((v, k) => {
              entry[k] = String(v);
            });
            submitted.push(entry);
            return { ok: true };
          },
          element: (
            <BookForm
              categories={[{ id: 3, name: "علوم" }]}
              submitLabel="إنشاء الكتاب"
            />
          ),
        },
      ],
      { initialEntries: ["/"] },
    );

    const { container } = render(<RouterProvider router={router} />);

    // Ensure no manual File ID text/number input is exposed
    expect(
      screen.queryByLabelText(/معرّف ملف PDF/i),
    ).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByLabelText("عنوان الكتاب")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText("عنوان الكتاب"), {
      target: { value: "كتاب الخوارزميات" },
    });

    // Submitting without PDF upload shows validation message
    fireEvent.click(screen.getByRole("button", { name: "إنشاء الكتاب" }));
    await waitFor(() => {
      expect(
        screen.getByText("يرجى رفع ملف PDF والتحقق منه أولاً"),
      ).toBeInTheDocument();
    });
    expect(submitted).toHaveLength(0);

    const fileInputs = container.querySelectorAll('input[type="file"]');
    const pdfInput = fileInputs[0] as HTMLInputElement;
    const imgInput = fileInputs[1] as HTMLInputElement;

    fireEvent.change(pdfInput, {
      target: {
        files: [new File(["%PDF"], "algo.pdf", { type: "application/pdf" })],
      },
    });
    await waitFor(() => {
      expect(screen.getByText(/معرّف: #41/)).toBeInTheDocument();
    });

    fireEvent.change(imgInput, {
      target: {
        files: [new File(["png"], "cover.png", { type: "image/png" })],
      },
    });
    await waitFor(() => {
      expect(screen.getByText(/معرّف: #42/)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("علوم"));
    fireEvent.click(screen.getByRole("button", { name: "إنشاء الكتاب" }));

    await waitFor(() => {
      expect(submitted).toEqual([
        {
          title: "كتاب الخوارزميات",
          pages: "100",
          thumbnailUrl: "",
          thumbnailFileId: "42",
          fileId: "41",
          categoryIds: "[3]",
        },
      ]);
    });
  });
});
