import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { filesApi } from "../../../api/modules/files/filesApi";
import { FileUploadField } from "./FileUploadField";
import { PdfUploadField } from "./PdfUploadField";

vi.mock("../../../api/modules/files/filesApi", () => ({
  filesApi: {
    createUploadUrl: vi.fn(),
    uploadFileToSignedUrl: vi.fn(),
    verify: vi.fn(),
  },
}));

describe("FileUploadField & PdfUploadField", () => {
  it("rejects non-PDF files without calling API", () => {
    const onUploaded = vi.fn();
    const { container } = render(<PdfUploadField onUploaded={onUploaded} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;

    const badFile = new File(["hello"], "notes.txt", { type: "text/plain" });
    fireEvent.change(input, { target: { files: [badFile] } });

    expect(screen.getByText("يُسمح فقط برفع ملفات PDF.")).toBeInTheDocument();
    expect(filesApi.createUploadUrl).not.toHaveBeenCalled();
  });

  it("uploads and verifies PDF with purpose=FILE and mimeType", async () => {
    vi.mocked(filesApi.createUploadUrl).mockResolvedValueOnce({
      success: true,
      data: {
        fileId: 77,
        purpose: "FILE",
        path: "files/77.pdf",
        uploadUrl: "https://upload.example.com/77",
        token: null,
        expiresIn: 600,
      },
    });
    vi.mocked(filesApi.uploadFileToSignedUrl).mockResolvedValueOnce(undefined);
    vi.mocked(filesApi.verify).mockResolvedValueOnce({
      success: true,
      data: {
        id: 77,
        purpose: "FILE",
        status: "CHECKED",
        mimeType: "application/pdf",
        size: 1234,
        createdAt: "2026-01-01T00:00:00Z",
      },
    });

    const onUploaded = vi.fn();
    const { container } = render(<PdfUploadField onUploaded={onUploaded} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;

    const pdfFile = new File(["%PDF-1.4"], "book.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(input, { target: { files: [pdfFile] } });

    await waitFor(() => {
      expect(filesApi.createUploadUrl).toHaveBeenCalledWith({
        purpose: "FILE",
        mimeType: "application/pdf",
      });
      expect(screen.getByText(/معرّف: #77/)).toBeInTheDocument();
      expect(onUploaded).toHaveBeenCalledWith(
        expect.objectContaining({ id: 77, purpose: "FILE", status: "CHECKED" }),
      );
    });
  });

  it("uploads and verifies thumbnail image with purpose=IMAGE and rejects invalid types", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:preview-cover");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);

    vi.mocked(filesApi.createUploadUrl).mockResolvedValueOnce({
      success: true,
      data: {
        fileId: 88,
        purpose: "IMAGE",
        path: "images/88.webp",
        uploadUrl: "https://upload.example.com/88",
        token: null,
        expiresIn: 600,
      },
    });
    vi.mocked(filesApi.uploadFileToSignedUrl).mockResolvedValueOnce(undefined);
    vi.mocked(filesApi.verify).mockResolvedValueOnce({
      success: true,
      data: {
        id: 88,
        purpose: "IMAGE",
        status: "CHECKED",
        mimeType: "image/webp",
        size: 4096,
        createdAt: "2026-01-01T00:00:00Z",
      },
    });

    const onUploaded = vi.fn();
    const { container } = render(
      <FileUploadField purpose="IMAGE" onUploaded={onUploaded} />,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;

    const badImg = new File(["gif"], "cover.gif", { type: "image/gif" });
    fireEvent.change(input, { target: { files: [badImg] } });
    expect(
      screen.getByText("يُسمح فقط بصور JPEG أو PNG أو WebP."),
    ).toBeInTheDocument();

    const pngFile = new File(["png-bytes"], "cover.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [pngFile] } });

    await waitFor(() => {
      expect(filesApi.createUploadUrl).toHaveBeenCalledWith({
        purpose: "IMAGE",
        mimeType: "image/png",
      });
      expect(screen.getByAltText("معاينة الغلاف")).toHaveAttribute(
        "src",
        "blob:preview-cover",
      );
      expect(onUploaded).toHaveBeenCalledWith(
        expect.objectContaining({ id: 88, purpose: "IMAGE" }),
        "blob:preview-cover",
      );
    });
  });
});
