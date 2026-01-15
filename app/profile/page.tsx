"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightFromBracket,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";

interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  provider: string;
  created_at: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/user/profile`, {
        credentials: "include",
      });
      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = "/";
          return;
        }
        throw new Error("Failed to fetch profile");
      }
      const data = await response.json();
      if (data.authenticated) {
        setUser(data.user);
      } else {
        window.location.href = "/";
      }
    } catch (err) {
      setError("Unable to load profile");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const response = await fetch(`${API_URL}/api/logout`, {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        window.location.href = "/";
      } else {
        setError("Failed to logout");
      }
    } catch (err) {
      setError("Error during logout");
      console.error(err);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 p-4 relative overflow-hidden">
      <div className="w-full max-w-2xl mx-auto z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-lg" />
            <span className="font-medium">Back</span>
          </Link>
          <h1 className="text-3xl font-light text-slate-900">Profile</h1>
          <div className="w-20"></div>
        </div>

        {/* Main Content */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-700">{error}</p>
          </div>
        ) : user ? (
          <>
            {/* Profile Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <div className="flex flex-col sm:flex-row items-center gap-8">
                {/* Avatar */}
                {user.picture && (
                  <div className="shrink-0">
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-24 h-24 rounded-2xl shadow-md object-cover"
                    />
                  </div>
                )}

                {/* User Info */}
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-2xl font-light text-slate-900 mb-1">
                    {user.name}
                  </h2>
                  <p className="text-slate-600 mb-4">{user.email}</p>
                  <div className="inline-block bg-blue-50 px-4 py-2 rounded-lg">
                    <span className="text-sm font-medium text-blue-700 capitalize">
                      {user.provider}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Details Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <h3 className="text-lg font-light text-slate-900 mb-6">
                Account Details
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">User ID</p>
                    <p className="text-slate-900 font-mono text-sm truncate">
                      {user.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Provider</p>
                    <p className="text-slate-900 capitalize font-medium">
                      {user.provider}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-slate-500 mb-1">Email</p>
                    <p className="text-slate-900">{user.email}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-slate-500 mb-1">Joined</p>
                    <p className="text-slate-900">
                      {new Date(user.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Logout Button */}
            <div className="flex gap-4">
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-500 text-white rounded-lg font-medium transition-all duration-200 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                <FontAwesomeIcon
                  icon={faArrowRightFromBracket}
                  className="text-lg"
                />
                <span>{loggingOut ? "Logging out..." : "Sign Out"}</span>
              </button>
            </div>
          </>
        ) : null}
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-64 h-64 bg-blue-100 rounded-full opacity-20 blur-3xl"></div>
      <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-64 h-64 bg-slate-200 rounded-full opacity-20 blur-3xl"></div>
    </main>
  );
}
