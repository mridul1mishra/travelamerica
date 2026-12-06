"use client";

import { useState } from "react";
import { useMember } from "@/app/components/auth/MemberProvider";
import { authClient } from "@/app/lib/auth-client";
import styles from "./MemberAuthForm.module.css";

/** On /register while signed in: sign out, then reload the page so the registration form shows. */
export default function SignOutToRegister() {
  const { invalidate } = useMember();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <div className={styles.secondaryActions}>
    <button type="button" disabled={busy} onClick={async () => {
      setBusy(true); setError("");
      try {
        const response = await authClient.signOut();
        if (response.error) throw new Error("Sign out unavailable");
        invalidate();
        window.location.reload();
      } catch {
        setError("We couldn't sign you out. Please try again.");
        setBusy(false);
      }
    }}>{busy ? "Signing out…" : "Not you? Sign out to create a different account"}</button>
    {error && <p className={styles.formError} role="alert">{error}</p>}
  </div>;
}
