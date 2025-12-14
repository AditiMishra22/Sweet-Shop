import { useState } from "react";
import { api } from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    Loader2,
    Candy,
    AlertCircle,
    CheckCircle,
    ArrowLeft,
    KeyRound
} from "lucide-react";

export default function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [formErrors, setFormErrors] = useState<{
        email?: string;
        password?: string;
        confirmPassword?: string;
    }>({});

    const [passwordStrength, setPasswordStrength] = useState({
        score: 0,
        criteria: {
            length: false,
            uppercase: false,
            lowercase: false,
            number: false,
            special: false
        }
    });

    const navigate = useNavigate();

    const validatePassword = (pass: string) => {
        const criteria = {
            length: pass.length >= 8,
            uppercase: /[A-Z]/.test(pass),
            lowercase: /[a-z]/.test(pass),
            number: /\d/.test(pass),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(pass)
        };

        const score = Object.values(criteria).filter(Boolean).length;
        setPasswordStrength({ score, criteria });

        if (pass.length > 0 && pass.length < 8) {
            return "Password must be at least 8 characters";
        }
        return "";
    };

    const validateForm = () => {
        const errors: typeof formErrors = {};

        // Email validation
        if (!email) {
            errors.email = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            errors.email = "Email is invalid";
        }

        // Password validation
        const passwordError = validatePassword(password);
        if (passwordError) {
            errors.password = passwordError;
        }

        // Confirm password validation
        if (!confirmPassword) {
            errors.confirmPassword = "Please confirm your password";
        } else if (password !== confirmPassword) {
            errors.confirmPassword = "Passwords do not match";
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const getPasswordStrengthColor = () => {
        if (passwordStrength.score === 0) return "bg-gray-200";
        if (passwordStrength.score <= 2) return "bg-red-500";
        if (passwordStrength.score <= 3) return "bg-yellow-500";
        if (passwordStrength.score <= 4) return "bg-blue-500";
        return "bg-green-500";
    };

    const getPasswordStrengthText = () => {
        if (passwordStrength.score === 0) return "Enter a password";
        if (passwordStrength.score <= 2) return "Weak";
        if (passwordStrength.score <= 3) return "Fair";
        if (passwordStrength.score <= 4) return "Good";
        return "Strong";
    };

    const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const payload = {
                email,
                password
            };

            await api.post("/api/auth/register", payload);

            setSuccess("Registration successful! Redirecting to login...");

            // Show success message before redirect
            setTimeout(() => {
                navigate("/login");
            }, 2000);
        } catch (err: any) {
            console.error("Registration error:", err);

            if (err.response?.status === 409) {
                setError("Email already registered");
            } else if (err.response?.status === 400) {
                setError("Invalid registration data");
            } else if (!err.response) {
                setError("Network error. Please check your connection");
            } else {
                setError("Registration failed. Please try again");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleGoBack = () => {
        navigate(-1);
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
                <div className="absolute bottom-1/3 left-1/4 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
                <div className="absolute top-2/3 right-1/3 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Back Button */}
                <button
                    onClick={handleGoBack}
                    className="mb-4 flex items-center gap-2 text-purple-600 hover:text-purple-800 font-medium transition-colors group"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    Back
                </button>

                {/* Register Card */}
                <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                    {/* Decorative Header */}
                    <div className="relative bg-linear-to-r from-blue-500 via-purple-600 to-pink-500 p-6">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
                                <Candy className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white">Join Sweet Shop</h1>
                        </div>
                        <p className="text-center text-white/90 font-medium">
                            Create your account and start exploring sweet treats
                        </p>
                    </div>

                    <div className="p-6 md:p-8">
                        {/* Success Message */}
                        {success && (
                            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 animate-fadeIn">
                                <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                                <div>
                                    <p className="text-green-700 font-medium">{success}</p>
                                    <p className="text-green-600 text-sm mt-1">You'll be redirected shortly...</p>
                                </div>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 animate-fadeIn">
                                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                                <p className="text-red-700">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleRegister} className="space-y-6">
                            {/* Email Input */}
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                    Email Address *
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            if (formErrors.email) setFormErrors({ ...formErrors, email: undefined });
                                        }}
                                        placeholder="you@example.com"
                                        className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                                            formErrors.email
                                                ? "border-red-300 bg-red-50"
                                                : "border-gray-200 hover:border-purple-300"
                                        }`}
                                        disabled={loading}
                                        required
                                    />
                                </div>
                                {formErrors.email && (
                                    <p className="mt-2 text-sm text-red-600 animate-fadeIn">{formErrors.email}</p>
                                )}
                            </div>

                            {/* Password Input */}
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                    Password *
                                </label>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            validatePassword(e.target.value);
                                            if (formErrors.password) setFormErrors({ ...formErrors, password: undefined });
                                        }}
                                        placeholder="Create a strong password"
                                        className={`w-full pl-10 pr-12 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                                            formErrors.password
                                                ? "border-red-300 bg-red-50"
                                                : "border-gray-200 hover:border-purple-300"
                                        }`}
                                        disabled={loading}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>

                                {/* Password Strength Indicator */}
                                {password && (
                                    <div className="mt-3 space-y-2 animate-fadeIn">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700">
                                                Password strength:{" "}
                                                <span
                                                    className={`font-bold ${
                                                        passwordStrength.score <= 2
                                                            ? "text-red-600"
                                                            : passwordStrength.score <= 3
                                                            ? "text-yellow-600"
                                                            : passwordStrength.score <= 4
                                                            ? "text-blue-600"
                                                            : "text-green-600"
                                                    }`}
                                                >
                                                    {getPasswordStrengthText()}
                                                </span>
                                            </span>
                                            <span className="text-sm text-gray-500">{passwordStrength.score}/5</span>
                                        </div>
                                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-500 ${getPasswordStrengthColor()}`}
                                                style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                                            ></div>
                                        </div>

                                        {/* Password Criteria */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`w-3 h-3 rounded-full ${
                                                        passwordStrength.criteria.length ? "bg-green-500" : "bg-gray-300"
                                                    }`}
                                                ></div>
                                                <span className="text-sm text-gray-600">At least 8 characters</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`w-3 h-3 rounded-full ${
                                                        passwordStrength.criteria.uppercase ? "bg-green-500" : "bg-gray-300"
                                                    }`}
                                                ></div>
                                                <span className="text-sm text-gray-600">Uppercase letter</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`w-3 h-3 rounded-full ${
                                                        passwordStrength.criteria.lowercase ? "bg-green-500" : "bg-gray-300"
                                                    }`}
                                                ></div>
                                                <span className="text-sm text-gray-600">Lowercase letter</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`w-3 h-3 rounded-full ${
                                                        passwordStrength.criteria.number ? "bg-green-500" : "bg-gray-300"
                                                    }`}
                                                ></div>
                                                <span className="text-sm text-gray-600">Number</span>
                                            </div>
                                            <div className="flex items-center gap-2 sm:col-span-2">
                                                <div
                                                    className={`w-3 h-3 rounded-full ${
                                                        passwordStrength.criteria.special ? "bg-green-500" : "bg-gray-300"
                                                    }`}
                                                ></div>
                                                <span className="text-sm text-gray-600">Special character</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {formErrors.password && (
                                    <p className="mt-2 text-sm text-red-600 animate-fadeIn">{formErrors.password}</p>
                                )}
                            </div>

                            {/* Confirm Password Input */}
                            <div>
                                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                    Confirm Password *
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            setConfirmPassword(e.target.value);
                                            if (formErrors.confirmPassword) {
                                                setFormErrors({ ...formErrors, confirmPassword: undefined });
                                            }
                                        }}
                                        placeholder="Re-enter your password"
                                        className={`w-full pl-10 pr-12 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                                            formErrors.confirmPassword
                                                ? "border-red-300 bg-red-50"
                                                : "border-gray-200 hover:border-purple-300"
                                        }`}
                                        disabled={loading}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {formErrors.confirmPassword && (
                                    <p className="mt-2 text-sm text-red-600 animate-fadeIn">
                                        {formErrors.confirmPassword}
                                    </p>
                                )}
                            </div>

                            {/* Terms and Conditions */}
                            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <input
                                        type="checkbox"
                                        id="terms"
                                        className="mt-1 w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                        required
                                    />
                                    <label htmlFor="terms" className="text-sm text-gray-700">
                                        I agree to the{" "}
                                        <Link to="/terms" className="text-purple-600 hover:text-purple-800 font-medium">
                                            Terms of Service
                                        </Link>{" "}
                                        and{" "}
                                        <Link to="/privacy" className="text-purple-600 hover:text-purple-800 font-medium">
                                            Privacy Policy
                                        </Link>
                                    </label>
                                </div>
                            </div>

                            {/* Register Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 px-4 bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Creating Account...
                                    </span>
                                ) : (
                                    "Create Account"
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="my-8 relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-white text-gray-500">Already have an account?</span>
                            </div>
                        </div>

                        {/* Login Link */}
                        <div className="text-center">
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-2 px-6 py-3 border-2 border-purple-600 text-purple-600 font-semibold rounded-xl hover:bg-purple-50 transition-all duration-300"
                            >
                                Sign In to Existing Account
                                <span className="text-lg">→</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 text-center">
                    <p className="text-gray-600 text-sm">
                        All your personal data is securely encrypted and protected
                    </p>
                    <p className="mt-2 text-gray-500 text-xs">
                        © {new Date().getFullYear()} Sweet Shop. Join our sweet community today!
                    </p>
                </div>
            </div>

            {/* Animation Keyframes for Tailwind */}
            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
        </div>
    );
}