"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

const CLIENT_ID = "662144750770-bamisep36vushk0h6t8t0r9bb3glrarh.apps.googleusercontent.com";
export default function GoogleButton({ onCredential }) {
  const buttonRef = useRef(null);

  const callbackRef = useRef(onCredential);
  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  function drawButton() {
    if (!window.google || !buttonRef.current) return;

    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: (response) => callbackRef.current(response.credential),
    });
    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      width: buttonRef.current.offsetWidth,
    });
  }

  useEffect(drawButton, []);

  if (!CLIENT_ID) {
    return (
      <p className="text-sm text-fog">
        Google sign in is switched off until a Google client ID is added.
      </p>
    );
  }

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" onLoad={drawButton} />
      <div ref={buttonRef} className="flex min-h-11 justify-center" />
    </>
  );
}
