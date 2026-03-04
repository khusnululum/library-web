import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { registerApi } from "@/features/auth/authApi";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const mutation = useMutation({
    mutationFn: registerApi,
    onSuccess: () => {
      navigate("/login");
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      alert("Password does not match");
      return;
    }

    mutation.mutate({
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow">
        <h1 className="text-2xl font-bold mb-2">Booky</h1>
        <h2 className="text-xl font-semibold mb-1">Register</h2>
        <p className="text-gray-500 mb-6">
          Create your account to start borrowing books.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            placeholder="Name"
            className="w-full border rounded-lg px-4 py-3"
            onChange={handleChange}
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            className="w-full border rounded-lg px-4 py-3"
            onChange={handleChange}
          />

          <input
            name="phone"
            placeholder="Nomor Handphone"
            className="w-full border rounded-lg px-4 py-3"
            onChange={handleChange}
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            className="w-full border rounded-lg px-4 py-3"
            onChange={handleChange}
          />

          <input
            name="confirmPassword"
            type="password"
            placeholder="Confirm Password"
            className="w-full border rounded-lg px-4 py-3"
            onChange={handleChange}
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-full font-semibold"
          >
            {mutation.isPending ? "Loading..." : "Submit"}
          </button>
        </form>

        <p className="text-center mt-6 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 font-medium">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
