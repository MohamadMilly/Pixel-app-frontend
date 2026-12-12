import { Navigate, useOutletContext } from "react-router";
import type { AccountView } from "../../shared/types/account.types";

interface RootOutletContext {
  account?: AccountView | null;
}

export function BooksListRedirect() {
  const outletContext = useOutletContext<RootOutletContext | undefined>();
  const target = outletContext?.account ? "/bookslist" : "/landing";
  return <Navigate to={target} replace />;
}
