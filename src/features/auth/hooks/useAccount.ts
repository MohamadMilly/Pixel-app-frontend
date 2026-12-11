import { useOutletContext } from "react-router";
import type { AccountView } from "../../../shared/types/account.types";

export function useAccount() {
  return useOutletContext<AccountView>();
}
