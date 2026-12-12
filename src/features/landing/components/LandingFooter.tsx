import { Link } from "react-router";
import pixelLogo from "../../../assets/pixel-logo.png";
import { LANDING_ENGINEERS } from "./landingData";

/** Landing page footer with quick links, copyright, and engineer GitHub credits. */
export function LandingFooter() {
  return (
    <footer
      dir="rtl"
      className="border-t border-slate-200 bg-secondary py-10 text-foreground"
    >
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs">
              <img
                src={pixelLogo}
                alt=""
                aria-hidden="true"
                className="size-full object-contain"
              />
            </span>
            <div>
              <p className="text-base font-bold text-foreground">
                فريق بكسل التعليمي
              </p>
              <p className="text-xs text-muted">
                منصة بكسل لطباعة وتوصيل الكتب والنوطات
              </p>
            </div>
          </div>

          <nav
            aria-label="روابط التذييل"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-muted"
          >
            <Link to="/bookslist" className="transition-colors hover:text-accent">
              قائمة الكتب
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-accent">
              الخصوصية والشروط
            </Link>
            <Link
              to="/auth/login/user"
              className="transition-colors hover:text-accent"
            >
              دخول المستخدمين
            </Link>
            <Link
              to="/auth/login/library"
              className="transition-colors hover:text-accent"
            >
              دخول المكتبات
            </Link>
          </nav>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-slate-200/90 pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-muted">
            © 2026 فريق بكسل التعليمي. جميع الحقوق محفوظة.
          </p>

          <p className="text-xs text-muted">
            تم إنشاء هذا التطبيق بواسطة المهندسين:{" "}
            {LANDING_ENGINEERS.map((engineer, index) => (
              <span key={engineer.githubUrl}>
                {index > 0 && " و"}
                <a
                  href={engineer.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline decoration-slate-300 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  {engineer.name}
                </a>
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
