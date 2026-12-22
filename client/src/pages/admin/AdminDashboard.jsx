import React, { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import "./AdminDashboard.css";
import api from "../../services/api";

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0,
        rejected: 0,
        withdrawn: 0
    });

    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [filterPriority, setFilterPriority] = useState("All");
    const [filterDepartment, setFilterDepartment] = useState("All");
    const [sortOrder, setSortOrder] = useState("newest");
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [analytics, setAnalytics] = useState({
        categoryStats: [],
        priorityStats: [],
        resolution: {
            total: 0,
            resolved: 0,
            resolutionRate: 0
        }
    });

    const token = localStorage.getItem("token");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            if (!token) {
                throw new Error("Admin token not found. Please log in.");
            }

            const [statsResponse, complaintsResponse, analyticsResponse] =
                await Promise.all([
                    api.get("/admin/stats"),
                    api.get("/admin/complaints"),
                    api.get("/admin/analytics")
                ]);

            setStats(statsResponse.data);
            setComplaints(complaintsResponse.data.complaints || []);
            setAnalytics(analyticsResponse.data);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to load dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, [token]);

    const updateStatus = async (complaintId, newStatus) => {
        try {
            const response = await api.put(
                `/admin/complaints/${complaintId}/status`,
                { status: newStatus }
            );

            setComplaints(previous =>
                previous.map(item =>
                    item._id === complaintId ? response.data.complaint : item
                )
            );

            // Refresh dashboard statistics and analytics
            await fetchDashboard();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Status update failed"
            );
        }
    };

    const assignDepartment = async (complaintId, department) => {
        try {
            const response = await api.put(
                `/admin/complaints/${complaintId}/assign`,
                { department }
            );

            setComplaints(previous =>
                previous.map(complaint =>
                    complaint._id === complaintId
                        ? response.data.complaint
                        : complaint
                )
            );

            alert("Department assigned successfully!");

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Department assignment failed"
            );
        }
    };

    const filteredComplaints = complaints
        .filter((complaint) => {
            const matchesSearch =
                (complaint.title || "")
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                (complaint.category || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesStatus =
                filterStatus === "All" ||
                complaint.status === filterStatus;

            const matchesPriority =
                filterPriority === "All" ||
                complaint.priority === filterPriority;

            const matchesDepartment =
                filterDepartment === "All" ||
                complaint.department === filterDepartment;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesDepartment
            );
        })
        .sort((a, b) => {
            const dateA = new Date(a.createdAt || 0).getTime();
            const dateB = new Date(b.createdAt || 0).getTime();

            return sortOrder === "newest"
                ? dateB - dateA
                : dateA - dateB;
        });

    if (loading) return <h2>Loading dashboard...</h2>;

    if (error) {
        return (
            <div className="admin-main">
                <h2>Dashboard Error</h2>
                <p>{error}</p>
                <button onClick={fetchDashboard}>Try Again</button>
            </div>
        );
    }

    return (
        <div className="admin-container">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">
                <div className="admin-logo">
                    CivicConnect
                </div>

                <nav className="admin-nav">
                    <button className="active">Dashboard</button>
                    <button onClick={() =>
                        document.getElementById("complaints-section")
                            ?.scrollIntoView({ behavior: "smooth" })
                    }>
                        All Complaints
                    </button>
                    <button onClick={fetchDashboard}>
                        Refresh Data
                    </button>
                </nav>
            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-main">

                <header className="admin-header">

                    <button
                        className="admin-logout-btn"
                        onClick={() => {
                            localStorage.removeItem("token");
                            localStorage.removeItem("user");
                            window.location.href = "/login";
                        }}
                    >
                        Logout
                    </button>

                    <div>
                        <h1>Admin Dashboard</h1>
                        <p className="admin-subtitle">
                            Complaint Management Overview
                        </p>
                    </div>

                    <button onClick={fetchDashboard}>
                        Refresh
                    </button>
                </header>

                {/* STATISTICS */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <h3>Total Complaints</h3>
                        <p>{stats.total}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Pending</h3>
                        <p>{stats.pending}</p>
                    </div>

                    <div className="stat-card">
                        <h3>In Progress</h3>
                        <p>{stats.inProgress}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Resolved</h3>
                        <p>{stats.resolved}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Rejected</h3>
                        <p>{stats.rejected}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Withdrawn</h3>
                        <p>{stats.withdrawn || 0}</p>
                    </div>

                </section>

                {/* ADMIN ANALYTICS */}
                <section className="analytics-section">
                    <h2>Complaint Analytics</h2>

                    <div className="analytics-grid">

                        {/* CATEGORY-WISE BAR CHART */}
                        <div className="analytics-card">
                            <h3>Complaints by Category</h3>

                            {analytics.categoryStats.length > 0 ? (
                                <ResponsiveContainer width="100%" height={280}>
                                    <BarChart data={analytics.categoryStats}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="_id" />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip />
                                        <Bar dataKey="count" fill="#2563eb" />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p>No category data available.</p>
                            )}
                        </div>

                        {/* PRIORITY PIE CHART */}
                        <div className="analytics-card">
                            <h3>Priority Distribution</h3>

                            {analytics.priorityStats.length > 0 ? (
                                <ResponsiveContainer width="100%" height={280}>
                                    <PieChart>
                                        <Pie
                                            data={analytics.priorityStats}
                                            dataKey="count"
                                            nameKey="_id"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={90}
                                            label
                                        >
                                            {analytics.priorityStats.map((item, index) => {
                                                const colors = [
                                                    "#16a34a",
                                                    "#eab308",
                                                    "#f97316",
                                                    "#dc2626"
                                                ];

                                                return (
                                                    <Cell
                                                        key={item._id || index}
                                                        fill={colors[index % colors.length]}
                                                    />
                                                );
                                            })}
                                        </Pie>

                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p>No priority data available.</p>
                            )}
                        </div>

                        {/* RESOLUTION RATE */}
                        <div className="analytics-card">
                            <h3>Complaint Resolution Rate</h3>

                            <div className="resolution-content">
                                <h2>
                                    {analytics.resolution.resolutionRate}%
                                </h2>

                                <p>
                                    {analytics.resolution.resolved} of{" "}
                                    {analytics.resolution.total} complaints resolved
                                </p>

                                <div className="resolution-progress">
                                    <div
                                        className="resolution-progress-fill"
                                        style={{
                                            width: `${analytics.resolution.resolutionRate}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                    </div>
                </section>

                {/* COMPLAINT TABLE */}
                <section
                    className="complaint-section"
                    id="complaints-section"
                >
                    <h2>All Complaints</h2>
                    <div style={{
                        display: "flex",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginBottom: "20px"
                    }}>
                        <input
                            type="text"
                            placeholder="Search title or category..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Withdrawn">Withdrawn</option>
                        </select>

                        <select
                            value={filterPriority}
                            onChange={(e) => setFilterPriority(e.target.value)}
                        >
                            <option value="All">All Priorities</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                        </select>

                        <select
                            value={filterDepartment}
                            onChange={(e) => setFilterDepartment(e.target.value)}
                        >
                            <option value="All">All Departments</option>
                            <option value="Water Supply Department">
                                Water Supply Department
                            </option>
                            <option value="Electricity Department">
                                Electricity Department
                            </option>
                            <option value="Road and Transport Department">
                                Road and Transport Department
                            </option>
                            <option value="Sanitation Department">
                                Sanitation Department
                            </option>
                            <option value="General Administration">
                                General Administration
                            </option>
                        </select>

                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                        </select>
                    </div>

                    <div className="table-wrapper">
                        <table className="complaint-table">

                            <thead>
                                <tr>
                                    <th>Complaint Title</th>
                                    <th>Submitted On</th>
                                    <th>Category</th>
                                    <th>Priority</th>
                                    <th>Duplicate</th>
                                    <th>Department</th>
                                    <th>Assign Department</th>
                                    <th>Status</th>
                                    <th>Citizen</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredComplaints.length > 0 ? (
                                    filteredComplaints.map(complaint => (
                                        <tr key={complaint._id}>
                                            <td>{complaint.title}</td>
                                            <td>
                                                {complaint.createdAt
                                                    ? new Date(complaint.createdAt).toLocaleString()
                                                    : "Not available"}
                                            </td>
                                            <td>{complaint.category}</td>
                                            <td>
                                                <span
                                                    className={`priority-badge priority-${(complaint.priority || "medium").toLowerCase()}`}
                                                >
                                                    {complaint.priority || "Medium"}
                                                </span>
                                            </td>
                                            <td>
                                                {complaint.isDuplicate ? (
                                                    <span className="duplicate-badge">
                                                        Duplicate
                                                    </span>
                                                ) : (
                                                    <span className="unique-badge">
                                                        Unique
                                                    </span>
                                                )}
                                            </td>
                                            <td>{complaint.department}</td>
                                            <td>
                                                <select
                                                    value={complaint.department}
                                                    onChange={(e) =>
                                                        assignDepartment(
                                                            complaint._id,
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="Unassigned">Unassigned</option>
                                                    <option value="Water Supply Department">
                                                        Water Supply Department
                                                    </option>
                                                    <option value="Electricity Department">
                                                        Electricity Department
                                                    </option>
                                                    <option value="Road and Transport Department">
                                                        Road and Transport Department
                                                    </option>
                                                    <option value="Sanitation Department">
                                                        Sanitation Department
                                                    </option>
                                                    <option value="General Administration">
                                                        General Administration
                                                    </option>
                                                </select>
                                            </td>

                                            <td>
                                                <select
                                                    value={complaint.status}
                                                    onChange={e =>
                                                        updateStatus(
                                                            complaint._id,
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="Pending">
                                                        Pending
                                                    </option>
                                                    <option value="In Progress">
                                                        In Progress
                                                    </option>
                                                    <option value="Resolved">
                                                        Resolved
                                                    </option>
                                                    <option value="Rejected">
                                                        Rejected
                                                    </option>
                                                    <option value="Withdrawn">
                                                        Withdrawn
                                                    </option>
                                                </select>
                                            </td>

                                            <td>
                                                {complaint.submittedBy?.name || "Unknown"}
                                            </td>

                                            <td>
                                                <button
                                                    onClick={() => setSelectedComplaint(complaint)}
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="10">
                                            No complaints found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>

                        </table>
                    </div>
                </section>

                {/* COMPLAINT DETAILS MODAL */}
                {selectedComplaint && (
                    <div className="complaint-modal">
                        <div className="complaint-modal-content">

                            <h2>Complaint Details</h2>

                            <p>
                                <strong>Title:</strong>{" "}
                                {selectedComplaint.title}
                            </p>

                            <p>
                                <strong>Description:</strong>{" "}
                                {selectedComplaint.description}
                            </p>

                            {selectedComplaint.imageUrl && (
                                <div className="admin-complaint-image">
                                    <h3>Attached Complaint Image</h3>

                                    <img
                                        src={selectedComplaint.imageUrl}
                                        alt="Complaint evidence"
                                        style={{
                                            width: "100%",
                                            maxWidth: "400px",
                                            maxHeight: "300px",
                                            objectFit: "contain",
                                            borderRadius: "10px",
                                            border: "1px solid #ddd",
                                            marginTop: "10px"
                                        }}
                                    />
                                </div>
                            )}

                            <p>
                                <strong>Category:</strong>{" "}
                                {selectedComplaint.category}
                            </p>

                            <p>
                                <strong>Priority:</strong>{" "}
                                {selectedComplaint.priority}
                            </p>

                            <p>
                                <strong>Department:</strong>{" "}
                                {selectedComplaint.department}
                            </p>

                            <p>
                                <strong>AI Reason:</strong>{" "}
                                {selectedComplaint.aiReason || "Not available"}
                            </p>

                            <p>
                                <strong>Status:</strong>{" "}
                                {selectedComplaint.status}
                            </p>

                            <p>
                                <strong>Possible Duplicate:</strong>{" "}
                                {selectedComplaint.isDuplicate ? "Yes" : "No"}
                            </p>

                            {selectedComplaint.isDuplicate && (
                                <p>
                                    <strong>Duplicate Of:</strong>{" "}
                                    {selectedComplaint.duplicateOf || "Not available"}
                                </p>
                            )}

                            <button
                                onClick={() => setSelectedComplaint(null)}
                            >
                                Close
                            </button>

                        </div>
                    </div>
                )}

            </main>
        </div>
    );
};

export default AdminDashboard;