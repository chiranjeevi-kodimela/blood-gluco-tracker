import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    ArrowLeft,
    CalendarDays,
    Droplets,
    RefreshCw,
    TrendingDown,
    TrendingUp,
    BarChart3,
} from "lucide-react";
import api from "../services/api";
import "../styles/reports.css";

const REPORT_TYPES = [
    { value: "daily", label: "Daily", description: "One selected day" },
    {
        value: "month-to-date",
        label: "Month to date",
        description: "From the 1st to selected date",
    },
    {
        value: "monthly",
        label: "Monthly",
        description: "Previous complete month",
    },
];

const SLOT_LABELS = {
    MORNING: "Morning (Fasting)",
    AFTER_BREAKFAST: "After Breakfast",
    AFTER_LUNCH: "After Lunch",
    AFTER_DINNER: "After Dinner",
};

const getLocalDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatDate = (dateString) => {
    if (!dateString) return "—";

    const [year, month, day] = dateString.slice(0, 10).split("-");

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const getPeriodLabel = (reportType, period) => {
    if (!period?.from || !period?.to) return "";

    if (reportType === "daily") {
        return formatDate(period.from);
    }

    return `${formatDate(period.from)} – ${formatDate(period.to)}`;
};

function Reports() {
    const [reportType, setReportType] = useState("daily");
    const [selectedDate, setSelectedDate] = useState(getLocalDate());
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let isActive = true;

        const loadReport = async () => {
            try {
                const response = await api.get(`/reports/${reportType}`, {
                    params: { date: selectedDate },
                });

                if (isActive) {
                    setReport(response.data);
                    setError("");
                }
            } catch (err) {
                if (isActive) {
                    setReport(null);
                    setError(
                        err.response?.data?.message ||
                        "Unable to load this report. Please try again."
                    );
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        };

        loadReport();

        return () => {
            isActive = false;
        };
    }, [reportType, selectedDate]);

    const handleRefresh = () => {
        setRefreshing(true);
        setLoading(true);

        // Changing this state triggers the report effect.
        setReport(null);
        setError("");
        loadLatestReport();
    };

    const loadLatestReport = async () => {
        try {
            const response = await api.get(`/reports/${reportType}`, {
                params: { date: selectedDate },
            });

            setReport(response.data);
            setError("");
        } catch (err) {
            setReport(null);
            setError(
                err.response?.data?.message ||
                "Unable to load this report. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const statistics = report?.statistics || {
        count: 0,
        highest: null,
        lowest: null,
        average: null,
    };

    const readings = report?.readings || [];

    return (
        <main className="reports-page">
            <header className="reports-header">
                <Link to="/dashboard" className="reports-brand">
                    <span className="reports-brand-icon">
                        <Droplets size={21} />
                    </span>
                    <span>GlucoTrack</span>
                </Link>

                <nav className="reports-header-nav">
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/readings">Readings</Link>
                    <span className="reports-nav-active">Reports</span>
                </nav>
            </header>

            <div className="reports-container">
                <div className="reports-heading">
                    <div>
                        <p className="reports-eyebrow">YOUR HEALTH OVERVIEW</p>
                        <h1>Glucose Reports</h1>
                        <p>
                            Understand your glucose readings across different
                            time periods.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="reports-refresh"
                        onClick={handleRefresh}
                        disabled={loading || refreshing}
                    >
                        <RefreshCw
                            size={17}
                            className={refreshing ? "reports-spinning" : ""}
                        />
                        Refresh
                    </button>
                </div>

                <section className="reports-controls">
                    <div className="report-type-selector">
                        {REPORT_TYPES.map((type) => (
                            <button
                                type="button"
                                key={type.value}
                                className={
                                    reportType === type.value
                                        ? "report-type-button active"
                                        : "report-type-button"
                                }
                                onClick={() => {
                                    setReportType(type.value);
                                    setReport(null);
                                    setLoading(true);
                                    setError("");
                                }}
                            >
                                <span>{type.label}</span>
                                <small>{type.description}</small>
                            </button>
                        ))}
                    </div>

                    <label className="reports-date-control">
                        <span>
                            <CalendarDays size={17} />
                            Reference date
                        </span>
                        <input
                            type="date"
                            value={selectedDate}
                            max={getLocalDate()}
                            onChange={(event) => {
                                setSelectedDate(event.target.value);
                                setReport(null);
                                setLoading(true);
                                setError("");
                            }}
                        />
                    </label>
                </section>

                {error && (
                    <div className="reports-error" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={handleRefresh}>
                            Try again
                        </button>
                    </div>
                )}

                <section className="reports-period">
                    <div className="reports-period-icon">
                        <BarChart3 size={21} />
                    </div>
                    <div>
                        <span>REPORTING PERIOD</span>
                        <strong>
                            {loading
                                ? "Loading report..."
                                : getPeriodLabel(reportType, report?.period)}
                        </strong>
                    </div>
                </section>

                <section className="reports-statistics">
                    <article className="report-stat-card stat-count">
                        <div className="report-stat-top">
                            <span>Total Readings</span>
                            <Activity size={19} />
                        </div>
                        <strong>{loading ? "—" : statistics.count}</strong>
                        <small>Readings recorded</small>
                    </article>

                    <article className="report-stat-card stat-high">
                        <div className="report-stat-top">
                            <span>Highest</span>
                            <TrendingUp size={19} />
                        </div>
                        <strong>
                            {loading || statistics.highest === null
                                ? "—"
                                : statistics.highest}
                        </strong>
                        <small>mg/dL</small>
                    </article>

                    <article className="report-stat-card stat-low">
                        <div className="report-stat-top">
                            <span>Lowest</span>
                            <TrendingDown size={19} />
                        </div>
                        <strong>
                            {loading || statistics.lowest === null
                                ? "—"
                                : statistics.lowest}
                        </strong>
                        <small>mg/dL</small>
                    </article>

                    <article className="report-stat-card stat-average">
                        <div className="report-stat-top">
                            <span>Average</span>
                            <Droplets size={19} />
                        </div>
                        <strong>
                            {loading || statistics.average === null
                                ? "—"
                                : Number(statistics.average).toFixed(1)}
                        </strong>
                        <small>mg/dL</small>
                    </article>
                </section>

                {reportType === "daily" && (
                    <section className="reports-readings-section">
                        <div className="reports-section-heading">
                            <div>
                                <h2>Daily Readings</h2>
                                <p>Individual readings for the selected day.</p>
                            </div>
                            <Link to="/readings">
                                Manage readings
                                <ArrowLeft size={15} />
                            </Link>
                        </div>

                        {loading ? (
                            <div className="reports-empty">
                                Loading readings...
                            </div>
                        ) : readings.length === 0 ? (
                            <div className="reports-empty">
                                <span className="reports-empty-icon">
                                    <Droplets size={25} />
                                </span>
                                <h3>No readings for this day</h3>
                                <p>
                                    There are no glucose readings recorded for
                                    the selected date.
                                </p>
                                <Link to="/readings">Add a reading</Link>
                            </div>
                        ) : (
                            <div className="reports-table-wrapper">
                                <table className="reports-table">
                                    <thead>
                                        <tr>
                                            <th>Time slot</th>
                                            <th>Date</th>
                                            <th>Glucose value</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {readings.map((reading) => (
                                            <tr key={reading.id}>
                                                <td>
                                                    <span className="report-slot">
                                                        {SLOT_LABELS[reading.slot] ||
                                                            reading.slot}
                                                    </span>
                                                </td>
                                                <td>{formatDate(reading.date)}</td>
                                                <td>
                                                    <strong className="report-reading-value">
                                                        {reading.value}{" "}
                                                        <small>mg/dL</small>
                                                    </strong>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}

                {reportType !== "daily" && !loading && !error && readings.length === 0 && (
                    <section className="reports-empty reports-range-empty">
                        <span className="reports-empty-icon">
                            <BarChart3 size={25} />
                        </span>
                        <h3>No readings in this period</h3>
                        <p>
                            No glucose readings were recorded during this
                            reporting period.
                        </p>
                        <Link to="/readings">Go to readings</Link>
                    </section>
                )}
            </div>
        </main>
    );
}

export default Reports;