"use client";

import { useEffect } from "react";

export default function AuthCallback() {
  useEffect(() => {
    // If opened in popup, notify parent window
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage(
        { type: "oauth-success" },
        window.location.origin
      );
      window.close();
    } else {
      // If not in popup (mobile), redirect to profile
      window.location.href = "/profile";
    }
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-slate-600">Completing authentication...</p>
      </div>
    </div>
  );
}
