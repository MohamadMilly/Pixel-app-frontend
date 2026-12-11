import type { ReactNode } from "react";

export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <main
      dir="rtl"
      className="mx-auto w-full flex-1 px-4 py-6 sm:px-8 sm:py-10"
    >
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </main>
  );
}
