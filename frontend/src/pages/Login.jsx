
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Activity, ArrowRight, Eye, EyeOff } from "lucide-react";

import { useAuth } from "../context/useAuth";
import "../styles/login.css";

const Login = () => {
    const { login, isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        try {
            setSubmitting(true);

            await login(
                formData.email.trim(),
                formData.password
            );

            navigate("/dashboard", { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to sign in. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return null;

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <main className="auth-page login-page">
            <section className="auth-showcase">
                <div className="showcase-top">
                    <div className="brand-lockup">
                        <div className="brand-icon">
                            <Activity size={23} />
                        </div>
                        <span>sweety</span>
                    </div>

                    <span className="showcase-tag">
                        YOUR HEALTH COMPANION
                    </span>
                </div>

                <div className="showcase-content">
                    <span className="eyebrow">
                        GOOD TO SEE YOU AGAIN
                    </span>

                    <h1>
                        Every reading
                        <span> tells a story.</span>
                    </h1>

                    <p>
                        Pick up where you left off. Your readings,
                        trends and health records are waiting for you
                        in one simple place.
                    </p>

                    <div className="showcase-note">
                        <div className="note-icon">
                            <Activity size={21} />
                        </div>
                        <div>
                            <strong>Your progress, all in one place.</strong>
                            <span>
                                Stay consistent. Understand your patterns.
                            </span>
                        </div>
                    </div>
                </div>

                <div className="showcase-footer">
                    <span>One day. One reading. One step forward.</span>
                    <span>02 — WELCOME BACK</span>
                </div>
            </section>

            <section className="auth-form-section">
                <div className="auth-form-wrapper">
                    <div className="mobile-brand">
                        <Activity size={21} />
                        <span>sweety</span>
                    </div>

                    <div className="form-heading">
                        <span className="form-kicker">WELCOME BACK</span>
                        <h2>Sign in to Sweety</h2>
                        <p>
                            Enter your details to access your glucose tracker.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-field">
                            <label htmlFor="email">Email address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="password">Password</label>

                            <div className="password-input-wrapper">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword((previous) => !previous)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="auth-error" role="alert">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={submitting}
                        >
                            {submitting ? "Signing in..." : "Sign in"}
                            {!submitting && <ArrowRight size={19} />}
                        </button>
                    </form>

                    <p className="auth-switch">
                        New to Sweety?
                        <Link to="/register">Create an account</Link>
                    </p>

                    <p className="auth-privacy">
                        Your account is private. Your readings belong to you.
                    </p>
                </div>
            </section>
        </main>
    );
};

export default Login;
