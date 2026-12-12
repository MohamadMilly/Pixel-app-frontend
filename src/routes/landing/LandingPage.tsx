import { useOutletContext } from "react-router";
import { LandingAboutSection } from "../../features/landing/components/LandingAboutSection";
import { LandingCommunitySection } from "../../features/landing/components/LandingCommunitySection";
import { LandingFooter } from "../../features/landing/components/LandingFooter";
import { LandingHeader } from "../../features/landing/components/LandingHeader";
import { LandingHero } from "../../features/landing/components/LandingHero";
import { LandingManagementSection } from "../../features/landing/components/LandingManagementSection";
import { LandingServicesSection } from "../../features/landing/components/LandingServicesSection";
import { LandingSubjectsSection } from "../../features/landing/components/LandingSubjectsSection";
import { LandingTelegramBanner } from "../../features/landing/components/LandingTelegramBanner";
import type { AccountView } from "../../shared/types/account.types";

interface LandingOutletContext {
  account?: AccountView | null;
}

/** Public landing page for Pixel Educational Team & Pixel Book Printing Platform. */
export function LandingPage() {
  const outletContext = useOutletContext<LandingOutletContext | undefined>();
  const account = outletContext?.account ?? null;
  const isAuthenticated = Boolean(account);

  return (
    <div
      dir="rtl"
      className="flex min-h-dvh flex-col bg-background text-foreground"
    >
      <LandingHeader account={account} />
      <main className="flex-1">
        <LandingHero isAuthenticated={isAuthenticated} />
        <LandingServicesSection />
        <LandingTelegramBanner />
        <LandingSubjectsSection />
        <LandingAboutSection />
        <LandingManagementSection />
        <LandingCommunitySection isAuthenticated={isAuthenticated} />
      </main>
      <LandingFooter />
    </div>
  );
}
