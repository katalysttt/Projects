import { randomBytes } from "crypto";
import { cookies } from "next/headers";

// Short-lived CSRF nonce for OAuth connect flows. The provider's authorize
// screen round-trips this value back to our callback; we compare it against
// the httpOnly cookie set here before exchanging the code.
export async function issueOAuthState(cookieName: string) {
  const state = randomBytes(16).toString("hex");
  const store = await cookies();
  store.set(cookieName, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 10,
    path: "/",
  });
  return state;
}

export async function consumeOAuthState(cookieName: string, returnedState: string | null) {
  const store = await cookies();
  const expected = store.get(cookieName)?.value;
  store.delete(cookieName);
  return !!expected && !!returnedState && expected === returnedState;
}
