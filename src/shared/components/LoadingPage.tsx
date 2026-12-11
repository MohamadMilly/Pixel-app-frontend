import { Spinner } from "./ui/Spinner";

export function LoadingPage() {
  return (
    <main
      dir="rtl"
      className="flex min-h-[60vh] items-center justify-center px-4"
    >
      <Spinner label="جار التحميل..." />
    </main>
  );
}
