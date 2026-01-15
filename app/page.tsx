"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGoogle,
  faGithub,
  faFacebook,
  faMicrosoft,
} from "@fortawesome/free-brands-svg-icons";

interface Provider {
  name: string;
  enabled: boolean;
  loginUrl: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function Home() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      const response = await fetch(`${API_URL}/api/providers`);
      if (!response.ok) throw new Error("Failed to fetch providers");
      const data = await response.json();
      setProviders(data.providers || []);
    } catch (err) {
      setError("Unable to load authentication providers");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getProviderIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case "google":
        return faGoogle;
      case "github":
        return faGithub;
      case "facebook":
        return faFacebook;
      case "microsoft":
        return faMicrosoft;
      default:
        return faGoogle;
    }
  };

  const getProviderLabel = (name: string) => {
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  const getProviderOrder = (name: string) => {
    const order: { [key: string]: number } = {
      google: 1,
      github: 2,
      facebook: 3,
      microsoft: 4,
    };
    return order[name.toLowerCase()] || 999;
  };

  const isMobile = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  };

  const handleLogin = (loginUrl: string) => {
    const frontendUrl = window.location.origin;
    const redirectUri = encodeURIComponent(`${frontendUrl}/auth/callback`);
    const authUrl = `${API_URL}${loginUrl}?redirect_uri=${redirectUri}`;

    // Mobile: redirect in same window
    if (isMobile()) {
      window.location.href = authUrl;
      return;
    }

    // Desktop: open popup window
    const width = 500;
    const height = 600;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    const popup = window.open(
      authUrl,
      "OAuth Login",
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes`
    );

    // Poll for popup closure or listen for message
    const pollTimer = setInterval(() => {
      if (popup && popup.closed) {
        clearInterval(pollTimer);
        // Check if login was successful
        checkAuthStatus();
      }
    }, 500);

    // Listen for message from popup
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== frontendUrl) return;
      
      if (event.data.type === "oauth-success") {
        clearInterval(pollTimer);
        if (popup) popup.close();
        window.removeEventListener("message", handleMessage);
        window.location.href = "/profile";
      }
    };

    window.addEventListener("message", handleMessage);
  };

  const checkAuthStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/api/user/profile`, {
        credentials: "include",
      });
      if (response.ok) {
        window.location.href = "/profile";
      }
    } catch (err) {
      console.error("Auth check failed:", err);
    }
  };

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md z-10">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-blue-500 to-blue-600 rounded-2xl mb-6 shadow-lg">
            <span className="text-2xl font-bold text-white">O</span>
          </div>
          <h1 className="text-4xl font-light text-slate-900 mb-2">Sign In</h1>
          <p className="text-slate-500 text-sm font-light">
            Choose your preferred authentication method
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Login Buttons */}
        <div className="space-y-3 mb-8">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : providers && providers.length > 0 ? (
            providers
              .filter((p) => p.enabled)
              .sort(
                (a, b) => getProviderOrder(a.name) - getProviderOrder(b.name)
              )
              .map((provider) => (
                <button
                  key={provider.name}
                  onClick={() => handleLogin(provider.loginUrl)}
                  className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-white border border-slate-200 rounded-lg font-medium text-slate-700 transition-all duration-200 hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-sm hover:shadow-md cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={getProviderIcon(provider.name)}
                    className="text-lg"
                  />
                  <span>Continue with {getProviderLabel(provider.name)}</span>
                </button>
              ))
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-500 text-sm">
                No authentication providers available
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-slate-500 text-xs">
            We never store your password. OAuth is a secure authentication
            standard.
          </p>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-64 h-64 bg-blue-100 rounded-full opacity-20 blur-3xl"></div>
      <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-64 h-64 bg-slate-200 rounded-full opacity-20 blur-3xl"></div>
    </main>
  );
}
