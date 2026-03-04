import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { loginApi } from "@/features/auth/authApi";
import { useDispatch } from "react-redux";
import { setCredentials } from "@/features/auth/authSlice";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Logo from "@/assets/logo.svg";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { useEffect } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: loginApi,
    onSuccess: (data) => {
      dispatch(setCredentials(data));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("FORM SUBMITTED");
    mutation.mutate({ email, password });
  };

  const { user, token } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (token && user) {
      if (user.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/home", { replace: true });
      }
    }
  }, [token, user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-8">
      <div className="w-full max-w-md">
        <div className="flex gap-2 mb-8">
          <img src={Logo} alt="Booky Logo" className="w-8 h-8" />
          <h1 className="text-2xl font-extrabold">Booky</h1>
        </div>

        <h2 className="text-xl font-bold mb-1">Login</h2>
        <p className="text-neutral-700 mb-6">
          Sign in to manage your library account.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 mb-4">
          <div>
            <Label htmlFor="email" className="text-sm font-bold">
              Email
            </Label>
            <Input
              type="email"
              placeholder="Email"
              className="w-full border rounded-lg px-4 py-3 h-12"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="password" className="text-sm font-bold">
              Password
            </Label>
            <Input
              type="password"
              placeholder="Password"
              className="w-full border rounded-lg px-4 py-3 h-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            className="w-full h-12 bg-primary-300 rounded-full font-bold"
          >
            {mutation.isPending ? "Loading..." : "Login"}
          </Button>
        </form>

        <p className="text-center mt-6 text-sm">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-600 font-medium">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
