import { useState } from "react";
import { Link } from "react-router";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [resetForm, setResetForm] = useState({
    password: "",
    confirm_password: "",
  });

  const [message, setMessage] = useState<string>("");
  const [resetMode, setResetMode] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;

    if (resetMode) {
      setResetForm((prev) => ({ ...prev, [name]: value }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // LOGIN
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setMessage("Signing in...");

    try {
      const response = await fetch(
        "https://x8ki-letl-twmt.n7.xano.io/api:7sOVqxPz/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();
      if (data.authToken) {
        localStorage.setItem("authToken", data.authToken);
        localStorage.setItem("user_id", String(data.user_id));

        setMessage("Login successful! Redirecting...");
        setTimeout(() => {
          window.location.href = "/home";
        }, 1200);
      } else {
        setMessage(data.message || "Invalid credentials");
      }
    } catch (error) {
      setMessage("Server Error. Try again.");
    }
  };

  // PASSWORD RESET
  const handlePasswordReset = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setMessage("Updating password...");

    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      setMessage("You must be logged in to reset password.");
      return;
    }

    try {
      const response = await fetch(
        "https://x8ki-letl-twmt.n7.xano.io/api:7sOVqxPz/reset/update_password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(resetForm),
        }
      );

      const data = await response.json();
      if (data?.message?.includes("success")) {
        setMessage("Password updated successfully!");
        setResetMode(false);
      } else {
        setMessage(data.message || "Password update failed");
      }
    } catch (err) {
      setMessage("Server error during reset.");
    }
  };

  return (
    <div className="flex flex-col flex-1">

      {/* --- ⭐ LOGO + ADMIN/DOCTOR HEADER --- */}
      <div className="w-full max-w-md pt-6 mx-auto text-center">
        <img
          src="https://cdn-icons-png.flaticon.com/512/2966/2966486.png"
          width={80}
          className="mx-auto drop-shadow-md"
        />

        <div className="mt-3 inline-block px-4 py-1 rounded-full text-sm font-semibold 
          bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md">
          For Admins & Doctors
        </div>
      </div>

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              {resetMode ? "Reset Password" : "Sign In"}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {resetMode
                ? "Enter your new password below"
                : "Enter your email and password to sign in!"}
            </p>
          </div>

          {/* SIGN IN */}
          {!resetMode ? (
            <form onSubmit={handleLogin}>
              <div className="space-y-6">
                <div>
                  <Label>Email *</Label>
                  <Input
                    placeholder="info@gmail.com"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <Label>Password *</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                    />

                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox checked={isChecked} onChange={setIsChecked} />
                    <span className="text-gray-700 dark:text-gray-400">
                      Keep me logged in
                    </span>
                  </div>

                  <span
                    onClick={() => setResetMode(true)}
                    className="text-sm text-brand-500 cursor-pointer hover:text-brand-600 dark:text-brand-400"
                  >
                    Forgot password?
                  </span>
                </div>

                <div>
                  <Button className="w-full" size="sm">
                    Sign in
                  </Button>
                </div>

                {message && (
                  <p className="text-center text-sm text-green-600 dark:text-green-400">
                    {message}
                  </p>
                )}
              </div>
            </form>
          ) : (
            // RESET PASSWORD
            <form onSubmit={handlePasswordReset}>
              <div className="space-y-6">
                <div>
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    name="password"
                    placeholder="Enter new password"
                    value={resetForm.password}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <Label>Confirm Password</Label>
                  <Input
                    type="password"
                    name="confirm_password"
                    placeholder="Confirm new password"
                    value={resetForm.confirm_password}
                    onChange={handleChange}
                  />
                </div>

                <Button className="w-full" size="sm">
                  Update Password
                </Button>

                <p
                  onClick={() => setResetMode(false)}
                  className="text-sm text-center cursor-pointer text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Back to Login
                </p>

                {message && (
                  <p className="text-center text-sm text-green-600 dark:text-green-400">
                    {message}
                  </p>
                )}
              </div>
            </form>
          )}

          {!resetMode && (
            <div className="mt-5">
              <p className="text-sm text-center text-gray-700 dark:text-gray-400">
                Don&apos;t have an account?{" "}
                <Link
                  to="/signup"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Sign Up
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
