import React, { useEffect, useState } from "react";
import SignUpSheet from "@/components/auth/SignUpSheet";
import useGuest from "@/hooks/useGuest";

const SEEN = "sk:signup_first_seen";
const WELCOME_DONE = "sk:welcome_done_once";

/* The first thing a visitor meets: the event map is already behind them, and
   the sign-up sits over it, small enough that the map shows above and around
   it. The welcome announcement always comes first, so this waits for it to be
   closed, and it never comes back once dismissed or joined. */
export default function SignUpGate() {
  const { checking, guest } = useGuest();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (checking || !guest) return undefined;
    if (sessionStorage.getItem(SEEN)) return undefined;

    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      setOpen(true);
    };

    // The announcement has already been closed on this device: straight in.
    if (localStorage.getItem(WELCOME_DONE)) {
      show();
      return undefined;
    }

    window.addEventListener("sk:welcome_done", show);
    return () => window.removeEventListener("sk:welcome_done", show);
  }, [checking, guest]);

  const close = () => {
    sessionStorage.setItem(SEEN, "1");
    setOpen(false);
  };

  return <SignUpSheet open={open} intent="Join Social Kingdom" onClose={close} />;
}