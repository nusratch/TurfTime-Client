"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import GoogleButton from "@/components/auth/GoogleButton";
import { clientApi } from "@/lib/clientApi";

const roleBoxClass =
  "flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-night-edge px-3 font-medium whitespace-nowrap has-checked:border-accent has-checked:text-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

const signUpRoles = [
  { value: "player", label: "Player" },
  { value: "owner", label: "Turf owner" },
];

const loginRoles = [
  { value: "player", label: "Player" },
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
];

export default function AuthForm({ mode, defaultRole = "player", nextPath = "/dashboard" }) {
  const isRegister = mode === "register";
  const roles = isRegister ? signUpRoles : loginRoles;

  const [role, setRole] = useState(defaultRole);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function sendLogin(path, body) {
    setError("");
    setSending(true);
    try {
      await clientApi(path, "POST", body);
      window.location.assign(nextPath);
    } catch (problem) {
      setError(problem.message);
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    const email = form.get("email").trim();
    const password = form.get("password");

    if (isRegister && form.get("name").trim() === "") {
      return setError("Enter your name.");
    }
    if (password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    if (isRegister) {
      sendLogin("/auth/register", { name: form.get("name").trim(), email, password, role });
    } else {
      sendLogin("/auth/login", { email, password, role });
    }
  }

  const otherPage = isRegister ? "/login" : "/register";
  const otherLink = `${otherPage}?next=${encodeURIComponent(nextPath)}`;

  return (
    <div className="grid lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-2">
      <div className="relative h-44 bg-night-2 lg:h-auto">
        <Image
          src="/turfs/turf-12.jpg"
          alt="A football beside a goal net under a floodlight"
          fill
          preload
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-night to-transparent lg:hidden" />
      </div>

      <div className="flex items-center px-4 py-10 sm:px-6 lg:px-16 lg:py-16">
        <div className="mx-auto w-full max-w-[400px]">
          <h1 className="heading-1">{isRegister ? "Create your account" : "Log in"}</h1>
          <p className="mt-3 text-fog">
            {isRegister ? "It takes a minute." : "Welcome back."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-5" noValidate>
            <fieldset>
              <legend className="label">{isRegister ? "Sign up as" : "Log in as"}</legend>
              <div className={`grid gap-2 ${isRegister ? "grid-cols-2" : "grid-cols-3"}`}>
                {roles.map((item) => (
                  <label key={item.value} className={roleBoxClass}>
                    <input
                      type="radio"
                      name="role"
                      value={item.value}
                      checked={role === item.value}
                      onChange={() => setRole(item.value)}
                      className="sr-only"
                    />
                    {item.label}
                  </label>
                ))}
              </div>
            </fieldset>

            {isRegister && (
              <label>
                <span className="label">Full name</span>
                <input type="text" name="name" autoComplete="name" maxLength={60} className="field" />
              </label>
            )}

            <label>
              <span className="label">Email</span>
              <input type="email" name="email" autoComplete="email" className="field" />
            </label>

            <label>
              <span className="label">Password</span>
              <input
                type="password"
                name="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                className="field"
              />
              {isRegister && (
                <span className="mt-2 block text-sm text-fog">At least 6 characters.</span>
              )}
            </label>

            {error && (
              <p role="alert" className="rounded-xl border border-danger px-4 py-3 text-sm">
                {error}
              </p>
            )}

            <button type="submit" disabled={sending} className="btn btn-primary w-full">
              {sending ? "One moment" : isRegister ? "Create account" : "Log in"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-4 text-sm text-fog">
            <span className="h-px flex-1 bg-night-line" />
            or
            <span className="h-px flex-1 bg-night-line" />
          </div>

          <GoogleButton
            onCredential={(credential) => sendLogin("/auth/google", { credential, role })}
          />

          <p className="mt-8 text-sm text-fog">
            {isRegister ? "Already have an account? " : "New here? "}
            <Link
              href={otherLink}
              className="font-medium text-chalk underline underline-offset-4 hover:text-accent"
            >
              {isRegister ? "Log in" : "Create an account"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
