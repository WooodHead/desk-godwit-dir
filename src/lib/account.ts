import { createWindseedAccountHook } from "./shared-kit/directory-account-client";

export const useDeskAccount = createWindseedAccountHook(
  "desk-godwit-dir",
  "https://deskgodwit.windseed.app",
);
