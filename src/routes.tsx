import { Navigate, type RouteObject } from "react-router";
import { App } from "./App";
import { rootLoader } from "./routes/rootLoader";
import { ProtectedRoute, protectedLoader } from "./features/auth";
import { GlobalErrorBoundary } from "./shared/components/errors/GlobalErrorBoundary";

// Auth
import { AuthLayout } from "./routes/auth/AuthLayout";
import { AdminLoginPage, loginAdminAction } from "./routes/auth/AdminLoginPage";
import {
  LibraryLoginPage,
  loginLibraryAction,
} from "./routes/auth/LibraryLoginPage";
import {
  LibrarySignupPage,
  signupLibraryAction,
} from "./routes/auth/LibrarySignupPage";
import { UserLoginPage, loginUserAction } from "./routes/auth/UserLoginPage";
import {
  UserSignupPage,
  signupUserAction,
} from "./routes/auth/UserSignupPage";

// Public & Shared
import { LandingPage } from "./routes/landing/LandingPage";
import {
  BookDetailsPage,
  bookDetailsAction,
  bookDetailsLoader,
} from "./routes/public/BookDetailsPage";
import {
  BookRatingsPage,
  bookRatingsAction,
  bookRatingsLoader,
} from "./routes/public/BookRatingsPage";
import {
  BooksListPage,
  booksListLoader,
} from "./routes/public/BooksListPage";
import { BooksListRedirect } from "./routes/public/BooksListRedirect";
import {
  NotificationsPage,
  notificationsAction,
  notificationsLoader,
} from "./routes/public/NotificationsPage";
import { PrivacyPolicyPage } from "./routes/public/PrivacyPolicyPage";
import { ProfilePage } from "./routes/public/ProfilePage";

// User
import {
  LibrariesListPage,
  librariesListLoader,
} from "./routes/user/LibrariesListPage";
import {
  LibraryDetailsPage,
  libraryDetailsAction,
  libraryDetailsLoader,
} from "./routes/user/LibraryDetailsPage";
import { librariesMapLoader } from "./routes/user/librariesMapResource";
import {
  PlaceOrderPage,
  placeOrderAction,
  placeOrderLoader,
} from "./routes/user/PlaceOrderPage";
import {
  ReceivedBooksPage,
  receivedBooksAction,
  receivedBooksLoader,
} from "./routes/user/ReceivedBooksPage";
import {
  UserOrderDetailPage,
  userOrderDetailAction,
  userOrderDetailLoader,
} from "./routes/user/UserOrderDetailPage";
import {
  UserOrdersPage,
  userOrdersAction,
  userOrdersLoader,
} from "./routes/user/UserOrdersPage";

// Library
import {
  LibraryDashboardPage,
  libraryDashboardLoader,
} from "./routes/library/LibraryDashboardPage";
import {
  LibraryOrderDetailPage,
  libraryOrderDetailAction,
  libraryOrderDetailLoader,
} from "./routes/library/LibraryOrderDetailPage";
import {
  LibraryOrdersPage,
  libraryOrdersAction,
  libraryOrdersLoader,
} from "./routes/library/LibraryOrdersPage";
import {
  LibraryPlanDetailPage,
  libraryPlanDetailAction,
  libraryPlanDetailLoader,
} from "./routes/library/LibraryPlanDetailPage";
import {
  LibraryPlansPage,
  libraryPlansAction,
  libraryPlansLoader,
} from "./routes/library/LibraryPlansPage";
import {
  LibraryProfilePage,
  libraryProfileAction,
  libraryProfileLoader,
} from "./routes/library/LibraryProfilePage";
import {
  LibrarySubscriptionDetailPage,
  librarySubscriptionDetailAction,
  librarySubscriptionDetailLoader,
} from "./routes/library/LibrarySubscriptionDetailPage";
import {
  LibrarySubscriptionsPage,
  librarySubscriptionsAction,
  librarySubscriptionsLoader,
} from "./routes/library/LibrarySubscriptionsPage";

// Admin
import {
  AdminAccountDetailPage,
  adminAccountDetailAction,
  adminAccountDetailLoader,
} from "./routes/admin/AdminAccountDetailPage";
import {
  AdminAccountsPage,
  adminAccountsAction,
  adminAccountsLoader,
} from "./routes/admin/AdminAccountsPage";
import {
  AdminAuditPage,
  adminAuditLoader,
} from "./routes/admin/AdminAuditPage";
import {
  AdminBooksPage,
  adminBooksAction,
  adminBooksLoader,
} from "./routes/admin/AdminBooksPage";
import {
  AdminCategoriesPage,
  adminCategoriesAction,
  adminCategoriesLoader,
} from "./routes/admin/AdminCategoriesPage";
import {
  AdminCreateBookPage,
  adminCreateBookAction,
  adminCreateBookLoader,
} from "./routes/admin/AdminCreateBookPage";
import {
  AdminDashboardPage,
  adminDashboardLoader,
} from "./routes/admin/AdminDashboardPage";
import {
  AdminEditBookPage,
  adminEditBookAction,
  adminEditBookLoader,
} from "./routes/admin/AdminEditBookPage";
import { AdminFilesPage, adminFilesAction } from "./routes/admin/AdminFilesPage";
import {
  AdminOrderDetailPage,
  adminOrderDetailLoader,
} from "./routes/admin/AdminOrderDetailPage";
import {
  AdminOrdersPage,
  adminOrdersLoader,
} from "./routes/admin/AdminOrdersPage";
import {
  AdminPlanDetailPage,
  adminPlanDetailAction,
  adminPlanDetailLoader,
} from "./routes/admin/AdminPlanDetailPage";
import {
  AdminPlansPage,
  adminPlansAction,
  adminPlansLoader,
} from "./routes/admin/AdminPlansPage";
import {
  AdminSubscriptionDetailPage,
  adminSubscriptionDetailAction,
  adminSubscriptionDetailLoader,
} from "./routes/admin/AdminSubscriptionDetailPage";
import {
  AdminSubscriptionsPage,
  adminSubscriptionsAction,
  adminSubscriptionsLoader,
} from "./routes/admin/AdminSubscriptionsPage";

const routes: RouteObject[] = [
  {
    id: "root",
    path: "/",
    element: <App />,
    loader: rootLoader,
    errorElement: <GlobalErrorBoundary />,
    children: [
      {
        path: "auth",
        element: <AuthLayout />,
        children: [
          {
            path: "login/user",
            element: <UserLoginPage />,
            action: loginUserAction,
          },
          {
            path: "login/library",
            element: <LibraryLoginPage />,
            action: loginLibraryAction,
          },
          {
            path: "login/admin",
            element: <AdminLoginPage />,
            action: loginAdminAction,
          },
          {
            path: "signup/user",
            element: <UserSignupPage />,
            action: signupUserAction,
          },
          {
            path: "signup/library",
            element: <LibrarySignupPage />,
            action: signupLibraryAction,
          },
        ],
      },

      { index: true, element: <BooksListRedirect /> },
      {
        path: "bookslist",
        element: <BooksListPage />,
        loader: booksListLoader,
      },
      {
        path: "bookslist/:bookId/details",
        element: <BookDetailsPage />,
        loader: bookDetailsLoader,
        action: bookDetailsAction,
      },
      {
        path: "bookslist/:bookId/ratings",
        element: <ProtectedRoute allowedRoles={["USER", "LIBRARY", "ADMIN"]} />,
        loader: protectedLoader,
        children: [
          {
            index: true,
            element: <BookRatingsPage />,
            loader: bookRatingsLoader,
            action: bookRatingsAction,
          },
        ],
      },
      { path: "landing", element: <LandingPage /> },
      { path: "privacy", element: <PrivacyPolicyPage /> },
      {
        path: "profile",
        element: <ProtectedRoute allowedRoles={["USER", "LIBRARY", "ADMIN"]} />,
        loader: protectedLoader,
        children: [{ index: true, element: <ProfilePage /> }],
      },

      // Legacy path aliases
      { path: "orders", element: <Navigate to="/user/orders" replace /> },
      {
        path: "booksPurchases",
        element: <Navigate to="/user/purchases" replace />,
      },

      // USER routes
      {
        path: "user",
        element: <ProtectedRoute allowedRoles={["USER"]} />,
        loader: protectedLoader,
        children: [
          { index: true, element: <Navigate to="/bookslist" replace /> },
          {
            path: "bookslist/:bookId/order",
            element: <PlaceOrderPage />,
            loader: placeOrderLoader,
            action: placeOrderAction,
          },
          {
            path: "orders",
            element: <UserOrdersPage />,
            loader: userOrdersLoader,
            action: userOrdersAction,
          },
          {
            path: "orders/:orderId",
            element: <UserOrderDetailPage />,
            loader: userOrderDetailLoader,
            action: userOrderDetailAction,
          },
          {
            path: "purchases",
            element: <ReceivedBooksPage />,
            loader: receivedBooksLoader,
            action: receivedBooksAction,
          },
          {
            path: "libraries",
            element: <LibrariesListPage />,
            loader: librariesListLoader,
          },
          {
            path: "libraries/map",
            loader: librariesMapLoader,
          },
          {
            path: "libraries/:libraryId",
            element: <LibraryDetailsPage />,
            loader: libraryDetailsLoader,
            action: libraryDetailsAction,
          },
          {
            path: "notifications",
            element: <NotificationsPage />,
            loader: notificationsLoader,
            action: notificationsAction,
          },
        ],
      },

      // LIBRARY routes
      {
        path: "library",
        element: <ProtectedRoute allowedRoles={["LIBRARY"]} />,
        loader: protectedLoader,
        children: [
          {
            index: true,
            element: <LibraryDashboardPage />,
            loader: libraryDashboardLoader,
          },
          {
            path: "orders",
            element: <LibraryOrdersPage />,
            loader: libraryOrdersLoader,
            action: libraryOrdersAction,
          },
          {
            path: "orders/:orderId",
            element: <LibraryOrderDetailPage />,
            loader: libraryOrderDetailLoader,
            action: libraryOrderDetailAction,
          },
          {
            path: "profile",
            element: <LibraryProfilePage />,
            loader: libraryProfileLoader,
            action: libraryProfileAction,
          },
          {
            path: "plans",
            element: <LibraryPlansPage />,
            loader: libraryPlansLoader,
            action: libraryPlansAction,
          },
          {
            path: "plans/:planId",
            element: <LibraryPlanDetailPage />,
            loader: libraryPlanDetailLoader,
            action: libraryPlanDetailAction,
          },
          {
            path: "subscriptions",
            element: <LibrarySubscriptionsPage />,
            loader: librarySubscriptionsLoader,
            action: librarySubscriptionsAction,
          },
          {
            path: "subscriptions/:subscriptionId",
            element: <LibrarySubscriptionDetailPage />,
            loader: librarySubscriptionDetailLoader,
            action: librarySubscriptionDetailAction,
          },
          {
            path: "notifications",
            element: <NotificationsPage />,
            loader: notificationsLoader,
            action: notificationsAction,
          },
        ],
      },

      // ADMIN routes
      {
        path: "admin",
        element: <ProtectedRoute allowedRoles={["ADMIN"]} />,
        loader: protectedLoader,
        children: [
          {
            index: true,
            element: <AdminDashboardPage />,
            loader: adminDashboardLoader,
          },
          {
            path: "accounts",
            element: <AdminAccountsPage />,
            loader: adminAccountsLoader,
            action: adminAccountsAction,
          },
          {
            path: "accounts/:accountId",
            element: <AdminAccountDetailPage />,
            loader: adminAccountDetailLoader,
            action: adminAccountDetailAction,
          },
          {
            path: "books",
            element: <AdminBooksPage />,
            loader: adminBooksLoader,
            action: adminBooksAction,
          },
          {
            path: "books/new",
            element: <AdminCreateBookPage />,
            loader: adminCreateBookLoader,
            action: adminCreateBookAction,
          },
          {
            path: "books/:bookId/edit",
            element: <AdminEditBookPage />,
            loader: adminEditBookLoader,
            action: adminEditBookAction,
          },
          {
            path: "categories",
            element: <AdminCategoriesPage />,
            loader: adminCategoriesLoader,
            action: adminCategoriesAction,
          },
          {
            path: "orders",
            element: <AdminOrdersPage />,
            loader: adminOrdersLoader,
          },
          {
            path: "orders/:orderId",
            element: <AdminOrderDetailPage />,
            loader: adminOrderDetailLoader,
          },
          {
            path: "plans",
            element: <AdminPlansPage />,
            loader: adminPlansLoader,
            action: adminPlansAction,
          },
          {
            path: "plans/:planId",
            element: <AdminPlanDetailPage />,
            loader: adminPlanDetailLoader,
            action: adminPlanDetailAction,
          },
          {
            path: "subscriptions",
            element: <AdminSubscriptionsPage />,
            loader: adminSubscriptionsLoader,
            action: adminSubscriptionsAction,
          },
          {
            path: "subscriptions/:subscriptionId",
            element: <AdminSubscriptionDetailPage />,
            loader: adminSubscriptionDetailLoader,
            action: adminSubscriptionDetailAction,
          },
          {
            path: "files",
            element: <AdminFilesPage />,
            action: adminFilesAction,
          },
          {
            path: "audit",
            element: <AdminAuditPage />,
            loader: adminAuditLoader,
          },
          {
            path: "notifications",
            element: <NotificationsPage />,
            loader: notificationsLoader,
            action: notificationsAction,
          },
        ],
      },
    ],
  },
];

export default routes;
