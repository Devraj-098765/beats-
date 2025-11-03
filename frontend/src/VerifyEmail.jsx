import { useEffect } from "react";
import { API_BASE } from './config.js'

export default function VerifyEmail() {
  useEffect(() => {
    const hash = window.location.hash; // #/verify-email?token=...
    const q = new URLSearchParams(hash.split("?")[1] || "");
    const token = q.get("token") || "";
    if (token) {
      fetch(`${API_BASE}/api/users/verify-email?token=${encodeURIComponent(token)}`)
        .then(() => { window.location.hash = `#/set-password?token=${encodeURIComponent(token)}` })
        .catch(() => alert("Verification failed"));
    }
  }, []);
  return null;
}


