import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, ArrowRight, Navigation, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigator } from "@/context/navigator-context";
import { toast } from "sonner";
export function AuthView({ signup = false }: { signup?: boolean }) {
  const { signIn, signUp, resetPassword, authUser, role, authReady } = useNavigator();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (authReady && authUser) {
      void navigate({ to: role === "admin" ? "/admin" : "/" });
    }
  }, [authReady, authUser, navigate, role]);

  return (
    <div className="auth-layout">
      <form
        className="auth-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const password = String(form.get("password"));
          if (signup && password !== form.get("confirm")) {
            setError("Your passwords do not match.");
            return;
          }
          setError("");
          setPending(true);
          try {
            const email = String(form.get("email")).trim();
            if (signup) {
              const confirmationRequired = await signUp(
                email,
                password,
                String(form.get("name")).trim(),
              );
              if (confirmationRequired) {
                toast.success("Account created. Check your email to confirm it, then sign in.");
                await navigate({ to: "/login" });
              } else {
                toast.success("Your account is ready.");
                await navigate({ to: "/" });
              }
            } else {
              const accountRole = await signIn(email, password);
              toast.success("Signed in successfully.");
              await navigate({ to: accountRole === "admin" ? "/admin" : "/" });
            }
          } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : "Authentication failed.");
          } finally {
            setPending(false);
          }
        }}
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-primary">
          <Navigation size={25} />
        </div>
        <h1 className="page-title mt-5">{signup ? "Create your account" : "Welcome back"}</h1>
        <p className="mb-7 mt-2 text-sm text-muted-foreground">
          {signup
            ? "Create an account to save your profile and shopping list."
            : "Sign in to access your saved shopping list and profile."}
        </p>
        {signup && (
          <>
            <label className="input-label" htmlFor="name">
              Full name
            </label>
            <input
              className="search-field"
              id="name"
              name="name"
              placeholder="Your name"
              required
            />
          </>
        )}
        <label className="input-label" htmlFor="email">
          Email address
        </label>
        <input
          className="search-field"
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          required
        />
        <label className="input-label" htmlFor="password">
          Password
        </label>
        <div className="relative">
          <input
            className="search-field pr-12"
            id="password"
            name="password"
            type={show ? "text" : "password"}
            placeholder="Enter your password"
            minLength={6}
            required
          />
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className="absolute right-1 top-1"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        {signup && (
          <>
            <label className="input-label" htmlFor="confirm">
              Confirm password
            </label>
            <input
              className="search-field"
              id="confirm"
              name="confirm"
              type={show ? "text" : "password"}
              placeholder="Repeat password"
              minLength={6}
              required
            />
          </>
        )}
        {!signup && (
          <div className="mb-7 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Your session is saved securely.</span>
            <Button
              variant="link"
              type="button"
              className="h-auto p-0 text-xs"
              disabled={pending}
              onClick={async (event) => {
                const form = event.currentTarget.form;
                if (!form) return;
                const email = String(new FormData(form).get("email") ?? "").trim();
                if (!email) {
                  setError("Enter your email address first to reset your password.");
                  return;
                }
                setError("");
                setPending(true);
                try {
                  await resetPassword(email);
                  toast.success("Password reset instructions have been sent to your email.");
                } catch (resetError) {
                  setError(
                    resetError instanceof Error
                      ? resetError.message
                      : "Could not send password reset instructions.",
                  );
                } finally {
                  setPending(false);
                }
              }}
            >
              Forgot password?
            </Button>
          </div>
        )}
        {error && (
          <p role="alert" className="mb-4 text-xs text-destructive">
            {error}
          </p>
        )}
        <Button className="h-11 w-full" type="submit" disabled={pending}>
          {pending ? "Please wait…" : signup ? "Create account" : "Sign in"}
          <ArrowRight />
        </Button>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {signup ? "Already have an account?" : "New to DMart Navigator?"}{" "}
          <Link to={signup ? "/login" : "/signup"} className="font-semibold text-primary">
            {signup ? "Sign in" : "Create an account"}
          </Link>
        </p>
        <div className="mt-7 border-t pt-5 text-center text-[11px] leading-6 text-muted-foreground">
          Your credentials are handled by Supabase Auth and are never stored in application code.
        </div>
      </form>
    </div>
  );
}

export function ProfileView() {
  const { user, authUser, authReady, updateProfile } = useNavigator();
  const [name, setName] = useState(user);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(user);
  }, [user]);

  if (!authReady) {
    return (
      <p role="status" className="p-8 text-center text-sm">
        Loading your profile…
      </p>
    );
  }

  if (!authUser) {
    return (
      <div className="empty-state">
        <UserRound size={42} />
        <h1 className="page-title">Sign in to view your profile</h1>
        <p>Your profile is connected to your Supabase account.</p>
        <Button asChild>
          <Link to="/login">Sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="page-title">My profile</h1>
      <p className="page-subtitle">Update the name shown on your account.</p>
      <form
        className="mt-7 max-w-xl rounded-lg border bg-card p-6"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError("");
          try {
            await updateProfile(name);
            toast.success("Profile updated.");
          } catch (updateError) {
            setError(
              updateError instanceof Error ? updateError.message : "Could not update your profile.",
            );
          } finally {
            setPending(false);
          }
        }}
      >
        <label className="input-label" htmlFor="profile-name">
          Display name
        </label>
        <input
          id="profile-name"
          className="search-field"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <label className="input-label mt-5" htmlFor="profile-email">
          Email address
        </label>
        <input id="profile-email" className="search-field" value={authUser.email ?? ""} readOnly />
        {error && (
          <p role="alert" className="mt-4 text-xs text-destructive">
            {error}
          </p>
        )}
        <Button className="mt-6" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </Button>
      </form>
    </>
  );
}
