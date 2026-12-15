
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    CalendarDays,
    Droplets,
    LogOut,
    RefreshCw,
    TrendingUp,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import api from "../services/api";
import "../styles/dashboard.css";

const SLOT_LABELS = {
    MORNING: "Morning fasting",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner",
};

const getLocalDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const today = getLocalDate();

    const fetchReport = useCallback(async () => {
        try {
            const response = await api.get("/reports/daily", {
                params: { date: today },
            });

            setReport(response.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your glucose report. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [today]);

    useEffect(() => {
        const loadReport = async () => {
            await fetchReport();
        };
        loadReport();
    }, [fetchReport]);

    const refreshReport = () => {
        setLoading(true);
        fetchReport();
    };

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const statistics = report?.statistics || {};
    const readings = report?.readings || [];

    const summaryCards = [
        {
            label: "Today's readings",
            value: statistics.count ?? 0,
            unit: "readings",
            icon: Activity,
            className: "summary-purple",
        },
        {
            label: "Average glucose",
            value: statistics.average ?? "--",
            unit: "mg/dL",
            icon: Droplets,
            className: "summary-coral",
        },
        {
            label: "Highest reading",
            value: statistics.highest ?? "--",
            unit: "mg/dL",
            icon: ArrowUpRight,
            className: "summary-orange",
        },
        {
            label: "Lowest reading",
            value: statistics.lowest ?? "--",
            unit: "mg/dL",
            icon: ArrowDownRight,
            className: "summary-green",
        },
    ];

    return (
        <div className="dashboard-page">
            <aside className="dashboard-sidebar">
                <div className="dashboard-brand">
                    <div className="dashboard-brand-icon">
                        <Droplets size={23} />
                    </div>
                    <span>swee<span>ty</span></span>
                </div>

                <div className="sidebar-section-label">WORKSPACE</div>

                <nav className="dashboard-nav">
                    <Link to="/dashboard" className="nav-item nav-item-active">
                        <Activity size={19} />
                        <span>Dashboard</span>
                    </Link>

                    <Link to="/readings" className="nav-item">
                        <Droplets size={19} />
                        <span>Readings</span>
                    </Link>

                    <Link to="/reports" className="nav-item">
                        <Activity size={19} />
                        <span>Reports</span>
                    </Link>
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-user">
                        <div className="user-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div className="sidebar-user-info">
                            <strong>{user?.name || "User"}</strong>
                            <span>Personal account</span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        <span>Sign out</span>
                    </button>
                </div>
            </aside>

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <p className="dashboard-eyebrow">
                            YOUR HEALTH OVERVIEW
                        </p>
                        <h1>Dashboard</h1>
                        <p className="dashboard-date">
                            <CalendarDays size={16} />
                            {formatDate(today)}
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={refreshReport}
                        disabled={loading}
                        title="Refresh report"
                    >
                        <RefreshCw size={17} />
                        <span>Refresh</span>
                    </button>
                </header>

                <section className="welcome-banner">
                    <div>
                        <p className="welcome-label">YOUR DAILY HEALTH CHECK</p>
                        <h2>
                            Hello, {user?.name?.split(" ")[0] || "there"}!
                        </h2>
                        <p>
                            Small steps and consistent tracking make a
                            difference. Here's your glucose summary for today.
                        </p>
                    </div>

                    <div className="welcome-icon">
                        <Droplets size={42} />
                    </div>
                </section>

                <section className="summary-section">
                    <div className="section-heading">
                        <div>
                            <h2>Today's summary</h2>
                            <p>Your glucose statistics at a glance</p>
                        </div>
                    </div>

                    {error && (
                        <div className="dashboard-error">
                            <span>{error}</span>
                            <button onClick={fetchReport}>Retry</button>
                        </div>
                    )}

                    <div className="summary-grid">
                        {summaryCards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <article
                                    className="summary-card"
                                    key={card.label}
                                >
                                    <div className="summary-card-top">
                                        <span>{card.label}</span>
                                        <div className={`summary-icon ${card.className}`}>
                                            <Icon size={19} />
                                        </div>
                                    </div>

                                    <div className="summary-value">
                                        {loading ? "..." : card.value}
                                    </div>
                                    <span className="summary-unit">
                                        {card.unit}
                                    </span>
                                </article>
                            );
                        })}
                    </div>
                </section>

                <section className="readings-section">
                    <div className="section-heading readings-heading">
                        <div>
                            <h2>Today's readings</h2>
                            <p>Your recorded glucose measurements</p>
                        </div>

                        <span className="reading-count">
                            {loading ? "Loading..." : `${readings.length} of 4`}
                        </span>
                    </div>

                    {loading ? (
                        <div className="readings-empty">
                            <div className="empty-icon">
                                <Activity size={25} />
                            </div>
                            <h3>Loading your readings</h3>
                            <p>Please wait while we retrieve your data.</p>
                        </div>
                    ) : readings.length === 0 ? (
                        <div className="readings-empty">
                            <div className="empty-icon">
                                <Droplets size={25} />
                            </div>
                            <h3>No readings recorded today</h3>
                            <p>
                                Your readings will appear here once you record
                                your first measurement.
                            </p>
                        </div>
                    ) : (
                        <div className="readings-list">
                            {readings.map((reading) => (
                                <article
                                    className="reading-row"
                                    key={reading.id}
                                >
                                    <div className="reading-slot-icon">
                                        <Droplets size={19} />
                                    </div>

                                    <div className="reading-details">
                                        <strong>
                                            {SLOT_LABELS[reading.slot] || reading.slot}
                                        </strong>
                                        <span>Today's measurement</span>
                                    </div>

                                    <div className="reading-value">
                                        {reading.value}
                                        <span>mg/dL</span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className="dashboard-note">
                    <div className="note-icon">
                        <TrendingUp size={20} />
                    </div>
                    <div>
                        <strong>Stay consistent</strong>
                        <p>
                            Keep recording your measurements to build a
                            useful picture of your glucose trends over time.
                        </p>
                    </div>
                </section>

                <footer className="dashboard-footer">
                    <span>swee<span>ty</span></span>
                    <span>Track consistently. Understand better.</span>
                </footer>
            </main>
        </div>
    );
};

export default Dashboard;
