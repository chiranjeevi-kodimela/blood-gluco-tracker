import {useState} from "react";
import {Link, Navigate, useNavigate} from "react-router-dom";
import {Activity, ArrowRight, Eye, EyeOff, HeartPulse } from "lucide-react";

import {useAuth} from "../context/useAuth";
import "../styles/register.css";

const Register= () => {
    const {register, isAuthenticated, loading} = useAuth();
    const navigate=useNavigate();
    
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError]=useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange=(event) => {
        const {name, value} = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit= async(event) => {
        event.preventDefault();
        setError("");

        if(formData.name.trim().length < 2) {
            setError("Name must be at least 2 characters lond.");
            return;
        }

        if(formData.password.length<8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        try{
            setSubmitting(true);

            await register(
                formData.name.trim(),
                formData.email.trim(),
                formData.password
            );
            navigate("/dashboard", {replace: true});
        } catch (error) {
            setError(
                error.response?.data?.message || "Unable to create your acccount. Please try again later."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if(loading) return null;

    if(isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <main className="auth-page register-page">
            <section classname="auth-showcase">
                <div className="showcase-top">
                    <div className="brand-lockup">
                        <div className="brsnd-icon">
                            <Activity size={23} />
                        </div>
                        <span>sweety</span>
                    </div>

                    <span classname="showcase-tag">
                        YOUR HEALTH COMPANION
                    </span>
                </div>

                <div className="showcase-content">
                    <span className="eyebrow">
                        A LITTLE MORE AWARENESS, EVERY DAY
                    </span>

                    <h1>
                        Understand your 
                        <span> numbers.</span>
                         Own your journey.
                    </h1>

                    <p>
                        Keep track of yoor glucose readings, discover patterns, and make every health decision with more confidence.
                    </p>

                    <div className="showcase-note">
                        <div className="note-icon">
                            <HeartPulse size={21} />
                        </div>
                        <div>
                            <strong>Small steps matter.</strong>
                            <span>
                                Your health journey starts with one reading.
                            </span>
                        </div>
                    </div>
                </div>

                <div className="showcase-footer">
                    <span>Made for everyday health awareness.</span>
                    <span> 01 - YOUR JOURNEY</span>
                </div>
            </section>

            <section className="auth-form-section">
                <div classname="auth-form-wrapper">
                    <div classname="mobile-brand">
                        <Activity size={21} />
                        <span>sweety</span>
                    </div>

                    <div classname="form-heading">
                        <span className="form-kicker">GET STARTED</span>
                        <h2>Create your account</h2>
                        <p>
                            Start building a clearer picture of your glucode health.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} classname="auth-form">
                        <div classname="form-field">
                            <label htmlFor="name">Full name</label>
                            <input 
                                id="name"
                                name="name"
                                type="text"
                                placeholder="Enter your name"
                                value={formData.name}
                                onChange={handleChange}
                                autoComplete="name"
                                minLength={2}
                                maxLength={80}
                                required
                            />    
                        </div>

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
                            <label htmlFor="password">Pawssword</label>

                            <div className="password-input-wrapper">
                                <input 
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="At least 8 characters"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                />

                                <button 
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword((previous) =>!previous)
                                    }
                                    aria-label={
                                        showPassword ? "Hide password" : "show password"
                                    }
                                >
                                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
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
                            classname="auth-submit"
                            disabled={submitting}
                        >
                            {submitting ? "Creating account.." : "Create account"}
                            {!submitting && <ArrowRight size={19} />}
                        </button>
                    </form>

                    <p className="auth-switch">
                        Already have an account?
                        <Link to="/login">Sign in</Link>
                    </p>

                    <p classname="auth-privacy">
                        Your account is private. Your readings belong to you.
                    </p>
                </div>

            </section>
        </main>
    );
};

export default Register;