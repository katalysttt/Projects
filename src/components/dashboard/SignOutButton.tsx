"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="text-sm font-medium text-ink-700 hover:text-ink-900"
    >
      Log out
    </button>
  );
}
