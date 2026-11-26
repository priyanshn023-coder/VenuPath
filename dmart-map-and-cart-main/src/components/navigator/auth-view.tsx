import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, ArrowRight, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigator } from "@/context/navigator-context";
import { toast } from "sonner";
export function AuthView({ signup = false }: { signup?: boolean }) {
  const { setUser } = useNavigator();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  return (
    <div className="auth-layout">
      <form
        className="auth-form"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const password = String(form.get("password"));
          if (signup && password !== form.get("confirm")) {
            setError("Your passwords do not match.");
            return;
          }
          setError("");
          setUser(
            String(form.get("name") || String(form.get("email")).split("@")[0]),
            signup || remember,
          );
          toast.success("You’re now exploring with a demo profile");
          navigate({ to: "/" });
        }}
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-primary">
          <Navigation size={25} />
        </div>
        <span className="demo-tag">Frontend demo · No real authentication</span>
        <h1 className="page-title mt-5">
          {signup ? "Create your demo profile" : "Welcome back, shopper"}
        </h1>
        <p className="mb-7 mt-2 text-sm text-muted-foreground">
          {signup
            ? "Make your next shopping trip a little simpler."
            : "Your store companion is ready when you are."}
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
            placeholder="At least 6 characters"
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
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-primary"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            <Button
              variant="link"
              type="button"
              className="h-auto p-0 text-xs"
              onClick={() =>
                toast.info(
                  "Demo mode has no password account to reset. Use any valid email and a demo password to continue.",
                )
              }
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
        <Button className="h-11 w-full" type="submit">
          {signup ? "Create Demo Profile" : "Enter Demo Store"}
          <ArrowRight />
        </Button>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {signup ? "Already exploring?" : "New to DMart Navigator?"}{" "}
          <Link to={signup ? "/login" : "/signup"} className="font-semibold text-primary">
            {signup ? "Demo login" : "Create a demo profile"}
          </Link>
        </p>
        <div className="mt-7 border-t pt-5 text-center text-[11px] leading-6 text-muted-foreground">
          Demo profiles are saved only on this device. Passwords are not stored or sent anywhere.
        </div>
      </form>
    </div>
  );
}
