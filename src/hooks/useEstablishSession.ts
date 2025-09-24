import { useEffect, useRef } from "react";
import { useAuth } from "react-oidc-context";

export function useEstablishSession() {
  const auth = useAuth();
  const once = useRef(false);

  useEffect(() => {
    if (once.current) return;
    if (auth.isAuthenticated && auth.user?.id_token) {
      once.current = true;
      fetch("/api/session", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.user.id_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      }).catch(() => {
        once.current = false;
      });
    }
  }, [auth.isAuthenticated, auth.user?.id_token]);
}
