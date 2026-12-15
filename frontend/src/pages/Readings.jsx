
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    ArrowLeft,
    CalendarDays,
    Check,
    Droplets,
    Pencil,
    Plus,
    RefreshCw,
    Trash2,
    X,
} from "lucide-react";

import api from "../services/api";
import "../styles/readings.css";

const SLOTS = [
    { value: "MORNING", label: "Morning fasting", time: "Before breakfast" },
    { value: "AFTER_BREAKFAST", label: "After breakfast", time: "Post-meal" },
    { value: "AFTER_LUNCH", label: "After lunch", time: "Post-meal" },
    { value: "AFTER_DINNER", label: "After dinner", time: "Post-meal" },
];

const getLocalDate = () => {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
    ].join("-");
};

const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

const getReadingDate = (date) =>
    typeof date === "string" ? date.slice(0, 10) : "";

const Readings = () => {
    const [selectedDate, setSelectedDate] = useState(getLocalDate());
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [form, setForm] = useState({
        date: getLocalDate(),
        slot: "MORNING",
        value: "",
    });

    const fetchReadings = useCallback(async () => {
        try {
            const response = await api.get("/readings", {
                params: { date: selectedDate },
            });

            setReadings(response.data.readings || []);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load readings. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [selectedDate]);

    useEffect(() => {
        let isActive = true;

        const loadReadings = async () => {
            try {
                const response = await api.get("/readings", {
                    params: { date: selectedDate },
                });

                if (isActive) {
                    setReadings(response.data.readings || []);
                    setError("");
                }
            } catch (err) {
                if (isActive) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load readings. Please try again."
                    );
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadReadings();

        return () => {
            isActive = false;
        };
    }, [selectedDate]);

    const handleDateChange = (event) => {
        setSelectedDate(event.target.value);
        setSuccess("");
        setError("");
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({
            date: selectedDate,
            slot: "MORNING",
            value: "",
        });
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const numericValue = Number(form.value);

        if (!form.value.trim()) {
            setError("Please enter a glucose value.");
            return;
        }

        if (!Number.isInteger(numericValue) || numericValue < 40 || numericValue > 600) {
            setError("Value must be between 40 and 600 mg/dl.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                date: form.date,
                slot: form.slot,
                value: numericValue,
            };

            if (editingId) {
                await api.put(`/readings/${editingId}`, payload);
                setSuccess("Reading updated successfully.");
            } else {
                await api.post("/readings", payload);
                setSuccess("Reading added successfully.");
            }

            setSelectedDate(form.date);
            setEditingId(null);
            setForm({
                date: form.date,
                slot: "MORNING",
                value: "",
            });

            if (form.date === selectedDate) {
                await fetchReadings();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save your reading. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (reading) => {
        setEditingId(reading.id);
        setForm({
            date: getReadingDate(reading.date),
            slot: reading.slot,
            value: String(reading.value),
        });
        setError("");
        setSuccess("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (reading) => {
        const confirmed = window.confirm(
            `Delete the ${SLOTS.find((slot) => slot.value === reading.slot)?.label || "selected"} reading?`
        );

        if (!confirmed) return;

        setDeletingId(reading.id);
        setError("");
        setSuccess("");

        try {
            await api.delete(`/readings/${reading.id}`);
            setSuccess("Reading deleted successfully.");
            await fetchReadings();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete this reading. Please try again."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const handleRefresh = () => {
        setLoading(true);
        fetchReadings();
    };

    const isFutureDate = selectedDate > getLocalDate();

    return (
        <div className="readings-page">
            <header className="readings-header">
                <div className="readings-brand">
                    <div className="readings-brand-icon">
                        <Droplets size={22} />
                    </div>
                    <span>gluco<span>track</span></span>
                </div>

                <Link to="/dashboard" className="back-dashboard">
                    <ArrowLeft size={17} />
                    Dashboard
                </Link>
            </header>

            <main className="readings-container">
                <section className="readings-title-section">
                    <div>
                        <p className="readings-eyebrow">YOUR HEALTH JOURNAL</p>
                        <h1>Glucose readings</h1>
                        <p className="readings-subtitle">
                            Record and manage your daily glucose measurements.
                        </p>
                    </div>

                    <div className="readings-title-icon">
                        <Activity size={30} />
                    </div>
                </section>

                <section className="reading-form-card">
                    <div className="reading-form-heading">
                        <div className="form-heading-icon">
                            {editingId ? <Pencil size={20} /> : <Plus size={21} />}
                        </div>

                        <div>
                            <h2>{editingId ? "Edit reading" : "Add a reading"}</h2>
                            <p>
                                {editingId
                                    ? "Update your glucose measurement."
                                    : "Enter your latest glucose measurement."}
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="reading-form-grid">
                            <div className="reading-field">
                                <label htmlFor="reading-date">Date</label>
                                <input
                                    id="reading-date"
                                    type="date"
                                    name="date"
                                    value={form.date}
                                    max={getLocalDate()}
                                    onChange={handleFormChange}
                                    required
                                />
                            </div>

                            <div className="reading-field">
                                <label htmlFor="reading-slot">Reading slot</label>
                                <select
                                    id="reading-slot"
                                    name="slot"
                                    value={form.slot}
                                    onChange={handleFormChange}
                                    required
                                >
                                    {SLOTS.map((slot) => (
                                        <option
                                            value={slot.value}
                                            key={slot.value}
                                        >
                                            {slot.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="reading-field">
                                <label htmlFor="reading-value">
                                    Glucose value (mg/dL)
                                </label>
                                <div className="glucose-input-wrapper">
                                    <Droplets size={18} />
                                    <input
                                        id="reading-value"
                                        type="number"
                                        name="value"
                                        min="40"
                                        max="600"
                                        step="1"
                                        placeholder="e.g. 110"
                                        value={form.value}
                                        onChange={handleFormChange}
                                        required
                                    />
                                    <span>mg/dL</span>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="reading-message reading-message-error">
                                <X size={17} />
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="reading-message reading-message-success">
                                <Check size={17} />
                                {success}
                            </div>
                        )}

                        <div className="reading-form-actions">
                            {editingId && (
                                <button
                                    type="button"
                                    className="cancel-edit-button"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>
                            )}

                            <button
                                type="submit"
                                className="save-reading-button"
                                disabled={saving || isFutureDate}
                            >
                                {saving ? "Saving..." : editingId ? "Update reading" : "Save reading"}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="reading-history-section">
                    <div className="reading-history-heading">
                        <div>
                            <h2>Reading history</h2>
                            <p>Measurements recorded on your selected date.</p>
                        </div>

                        <button
                            className="reading-refresh-button"
                            onClick={handleRefresh}
                            disabled={loading}
                            title="Refresh readings"
                        >
                            <RefreshCw size={17} />
                        </button>
                    </div>

                    <div className="reading-date-filter">
                        <CalendarDays size={19} />
                        <div>
                            <label htmlFor="history-date">Select date</label>
                            <input
                                id="history-date"
                                type="date"
                                value={selectedDate}
                                max={getLocalDate()}
                                onChange={handleDateChange}
                            />
                        </div>

                        <span>{formatDate(selectedDate)}</span>
                    </div>

                    {loading ? (
                        <div className="reading-history-empty">
                            <Activity size={25} />
                            <h3>Loading readings...</h3>
                        </div>
                    ) : error && readings.length === 0 ? (
                        <div className="reading-history-empty">
                            <X size={25} />
                            <h3>Unable to load readings</h3>
                            <p>{error}</p>
                        </div>
                    ) : readings.length === 0 ? (
                        <div className="reading-history-empty">
                            <div className="history-empty-icon">
                                <Droplets size={27} />
                            </div>
                            <h3>No readings for this date</h3>
                            <p>
                                Add your first measurement using the form above.
                            </p>
                        </div>
                    ) : (
                        <div className="reading-history-list">
                            {readings.map((reading) => {
                                const slot = SLOTS.find(
                                    (item) => item.value === reading.slot
                                );

                                return (
                                    <article
                                        className="reading-history-row"
                                        key={reading.id}
                                    >
                                        <div className="history-reading-icon">
                                            <Droplets size={20} />
                                        </div>

                                        <div className="history-reading-info">
                                            <strong>
                                                {slot?.label || reading.slot}
                                            </strong>
                                            <span>{slot?.time || "Recorded measurement"}</span>
                                        </div>

                                        <div className="history-reading-value">
                                            {reading.value}
                                            <span>mg/dL</span>
                                        </div>

                                        <div className="history-reading-actions">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(reading)}
                                                title="Edit reading"
                                                aria-label="Edit reading"
                                                disabled={saving || deletingId !== null}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(reading)}
                                                title="Delete reading"
                                                aria-label="Delete reading"
                                                disabled={deletingId === reading.id || saving}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    <p className="reading-limit-note">
                        <Activity size={15} />
                        Maximum four readings per day — one for each reading slot.
                    </p>
                </section>
            </main>
        </div>
    );
};

export default Readings;
