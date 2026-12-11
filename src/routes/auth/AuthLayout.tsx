import { Outlet } from "react-router";

export function AuthLayout() {
  return (
    <main
      dir="rtl"
      className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12"
    >
      <div className="w-full max-w-lg">
        <Outlet />
      </div>
    </main>
  );
}
