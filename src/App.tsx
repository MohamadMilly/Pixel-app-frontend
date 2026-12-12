import { Outlet, useLoaderData, useMatch, useNavigation } from "react-router";
import { useNotificationsSocket } from "./features/notification";
import type { RootLoaderData } from "./routes/rootLoader";
import Sidebar from "./shared/components/Sidebar";
import { Spinner } from "./shared/components/ui/Spinner";

function App() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";
  const isLanding = Boolean(useMatch("/landing"));
  const { account, unreadCount: initialUnreadCount } =
    useLoaderData<RootLoaderData>();

  const socketEnabled =
    Boolean(account) &&
    !(account?.role === "LIBRARY" && account.subscriptionActive === false);
  const { unreadCount } = useNotificationsSocket(
    socketEnabled,
    initialUnreadCount,
  );

  if (isLanding) {
    return (
      <div dir="rtl" className="flex min-h-dvh flex-col">
        {isLoading && <Spinner className="mt-6 mb-3" label="جار التحميل..." />}
        <Outlet context={{ account, unreadCount }} />
      </div>
    );
  }

  return (
    <div dir="rtl" className="flex min-h-dvh flex-col lg:flex-row">
      <Sidebar account={account} unreadCount={unreadCount} />
      <div className="flex min-w-0 flex-1 flex-col">
        {isLoading && <Spinner className="mt-6 mb-3" label="جار التحميل..." />}
        <Outlet context={{ account, unreadCount }} />
      </div>
    </div>
  );
}

export { App };
