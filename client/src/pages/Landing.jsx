import React from "react";
import { Link } from "react-router-dom";
import "./Landing.css";

function Landing() {
    return (
        <div className="landing-container">
            <nav className="landing-nav">
                <div className="landing-logo">CivicConnect</div>
                <div className="landing-nav-actions">
                    <Link to="/login" className="btn-outline">
                        Login
                    </Link>
                    <Link to="/register" className="btn-primary">
                        Get Started
                    </Link>
                </div>
            </nav>

            <header className="landing-hero">
                <span className="landing-badge">
                    AI-Powered Municipal Complaint System
                </span>
                <h1>
                    Report Civic Issues.
                    <br />
                    Routed Automatically by AI.
                </h1>
                <p>
                    CivicConnect uses multimodal Gemini AI to analyze complaint
                    descriptions and photos, detect duplicates, assign priority,
                    and route issues straight to the right department.
                </p>
                <div className="landing-hero-actions">
                    <Link to="/register" className="btn-primary btn-lg">
                        Submit a Complaint
                    </Link>
                    <Link to="/login" className="btn-outline btn-lg">
                        Admin / Citizen Login
                    </Link>
                </div>
            </header>

            <section className="landing-features">
                <div className="feature-card">
                    <h3>Multimodal AI Routing</h3>
                    <p>
                        Analyzes both text and uploaded issue photos via Gemini
                        API to classify category, priority, and target
                        department with fallback resilience.
                    </p>
                </div>
                <div className="feature-card">
                    <h3>Duplicate Detection</h3>
                    <p>
                        Automatically flags potentially duplicate complaints to
                        keep municipal queues clean and reduce wasted effort.
                    </p>
                </div>
                <div className="feature-card">
                    <h3>Live Tracking & Analytics</h3>
                    <p>
                        Citizens track status timelines in real time while
                        admins manage workflows with Recharts category and
                        priority analytics.
                    </p>
                </div>
            </section>
        </div>
    );
}

export default Landing;