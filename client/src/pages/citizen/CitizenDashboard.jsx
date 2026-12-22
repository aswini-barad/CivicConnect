import React, { useState, useEffect } from "react";
import "./CitizenDashboard.css";
import api from "../../services/api";

function CitizenDashboard() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [complaintsLoading, setComplaintsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [result, setResult] = useState(null);
    const [complaints, setComplaints] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [selectedComplaint, setSelectedComplaint] = useState(null);

    // Calculate complaint statistics
    const totalComplaints = complaints.length;

    const pendingComplaints = complaints.filter(
        (c) => c.status === "Pending"
    ).length;

    const inProgressComplaints = complaints.filter(
        (c) => c.status === "In Progress"
    ).length;

    const resolvedComplaints = complaints.filter(
        (c) => c.status === "Resolved"
    ).length;

    // Filter complaints based on search, status, and priority
    const filteredComplaints = complaints.filter((complaint) => {
        const matchesSearch = complaint.title
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            complaint.status === statusFilter;

        const matchesPriority =
            priorityFilter === "All" ||
            complaint.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    const token = localStorage.getItem("token");

    // Fetch complaints submitted by the logged-in citizen
    const fetchMyComplaints = async () => {
        if (!token) return;

        try {
            setComplaintsLoading(true);

            const response = await api.get("/complaints/my");

            const data = response.data;

            setComplaints(
                Array.isArray(data) ? data : data.complaints || []
            );

        } catch (error) {
            console.error(
                "Fetch complaints error:",
                error.response?.data?.message || error.message
            );
        } finally {
            setComplaintsLoading(false);
        }
    };

    useEffect(() => {
        fetchMyComplaints();
    }, []);

    // Submit a new complaint
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token) {
            setMessage("Please log in as a citizen first.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");
            setResult(null);

            const formData = new FormData();
            formData.append("title", title);
            formData.append("description", description);

            if (image) {
                formData.append("image", image);
            }

            const response = await api.post("/complaints", formData);

            const data = response.data;

            setResult(data.complaint || data);
            setMessage("Complaint submitted successfully!");

            setTitle("");
            setDescription("");
            setImage(null);

            await fetchMyComplaints();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                error.message ||
                "Failed to submit complaint"
            );
        } finally {
            setLoading(false);
        }
    };

    // Withdraw a pending complaint
    const handleWithdraw = async (complaintId) => {
        const confirmed = window.confirm(
            "Are you sure you want to withdraw this complaint?"
        );

        if (!confirmed) return;

        try {
            await api.put(`/complaints/${complaintId}/withdraw`);

            setMessage("Complaint withdrawn successfully!");

            if (selectedComplaint?._id === complaintId) {
                setSelectedComplaint((prev) => ({
                    ...prev,
                    status: "Withdrawn"
                }));
            }

            await fetchMyComplaints();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to withdraw complaint"
            );
        }
    };

    return (
        <div className="citizen-container">

            <aside className="citizen-sidebar">
                <h2>CivicConnect</h2>

                <nav>
                    <button
                        className="active"
                        onClick={() =>
                            window.scrollTo({ top: 0, behavior: "smooth" })
                        }
                    >
                        Dashboard
                    </button>

                    <button
                        onClick={() =>
                            document.getElementById("submit-complaint")
                                ?.scrollIntoView({ behavior: "smooth" })
                        }
                    >
                        Submit Complaint
                    </button>

                    <button
                        onClick={() =>
                            document.getElementById("my-complaints")
                                ?.scrollIntoView({ behavior: "smooth" })
                        }
                    >
                        My Complaints
                    </button>
                </nav>
            </aside>

            <main className="citizen-main">

                <header className="citizen-header">
                    <div>
                        <h1>Citizen Dashboard</h1>
                        <p>Submit and track your complaints</p>
                    </div>

                    <button
                        className="logout-btn"
                        onClick={() => {
                            localStorage.removeItem("token");
                            localStorage.removeItem("user");
                            window.location.href = "/login";
                        }}
                    >
                        Logout
                    </button>
                </header>

                {/* STATISTICS CARDS */}
                <section className="citizen-stats-grid">

                    <div className="citizen-stat-card">
                        <h3>Total Complaints</h3>
                        <p>{totalComplaints}</p>
                    </div>

                    <div className="citizen-stat-card">
                        <h3>Pending</h3>
                        <p>{pendingComplaints}</p>
                    </div>

                    <div className="citizen-stat-card">
                        <h3>In Progress</h3>
                        <p>{inProgressComplaints}</p>
                    </div>

                    <div className="citizen-stat-card">
                        <h3>Resolved</h3>
                        <p>{resolvedComplaints}</p>
                    </div>

                </section>

                {/* Complaint Form */}
                <section
                    className="complaint-form-section"
                    id="submit-complaint"
                >
                    <h2>Submit a New Complaint</h2>

                    <form onSubmit={handleSubmit}>

                        <label>Complaint Title</label>
                        <input
                            type="text"
                            placeholder="Enter complaint title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />

                        <label>Complaint Description</label>
                        <textarea
                            placeholder="Describe your problem in detail..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows="6"
                            required
                        />

                        <label>Upload Complaint Image (Optional)</label>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => setImage(e.target.files[0] || null)}
                        />

                        {image && (
                            <div className="image-preview">
                                <p>Selected Image: {image.name}</p>
                                <img
                                    src={URL.createObjectURL(image)}
                                    alt="Complaint preview"
                                    style={{
                                        width: "180px",
                                        height: "130px",
                                        objectFit: "cover",
                                        borderRadius: "8px"
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setImage(null)}
                                >
                                    Remove Image
                                </button>
                            </div>
                        )}

                        <button type="submit" disabled={loading}>
                            {loading ? "Submitting..." : "Submit Complaint"}
                        </button>

                    </form>

                    {message && (
                        <p className="citizen-message">{message}</p>
                    )}

                    {result && (
                        <div className="ai-result">
                            <h3>AI Classification Result</h3>
                            <p><strong>Category:</strong> {result.category}</p>
                            <p><strong>Priority:</strong> {result.priority}</p>
                            <p><strong>Department:</strong> {result.department}</p>
                            <p><strong>AI Reason:</strong> {result.aiReason}</p>
                            <p><strong>Status:</strong> {result.status}</p>

                            {result.isDuplicate && (
                                <p className="duplicate-warning">
                                    This complaint may be a duplicate.
                                </p>
                            )}
                        </div>
                    )}
                </section>

                {/* My Complaints Section */}
                <section className="my-complaints-section" id="my-complaints">

                    <h2>My Complaints</h2>

                    <div className="citizen-filters">

                        <input
                            type="text"
                            placeholder="Search complaint..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Withdrawn">Withdrawn</option>
                        </select>

                        <select
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                        >
                            <option value="All">All Priority</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                        </select>

                    </div>

                    {complaintsLoading ? (
                        <p>Loading complaints...</p>
                    ) : filteredComplaints.length === 0 ? (
                        <p>No matching complaints found.</p>
                    ) : (

                        <div className="citizen-table-wrapper">
                            <table className="citizen-table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Submitted On</th>
                                        <th>Category</th>
                                        <th>Priority</th>
                                        <th>Department</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredComplaints.map((complaint) => (
                                        <tr key={complaint._id}>
                                            <td>{complaint.title}</td>
                                            <td>
                                                {complaint.createdAt
                                                    ? new Date(complaint.createdAt).toLocaleString()
                                                    : "Not available"}
                                            </td>
                                            <td>{complaint.category}</td>
                                            <td>
                                                <span className={`citizen-priority priority-${(complaint.priority || "low").toLowerCase()}`}>
                                                    {complaint.priority}
                                                </span>
                                            </td>
                                            <td>{complaint.department}</td>
                                            <td>
                                                <span className={`citizen-status status-${(complaint.status || "pending").toLowerCase().replace(/\s+/g, "-")}`}>
                                                    {complaint.status}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    className="view-details-btn"
                                                    onClick={() => setSelectedComplaint(complaint)}
                                                >
                                                    View Details
                                                </button>

                                                {complaint.status === "Pending" && (
                                                    <button
                                                        className="withdraw-btn"
                                                        onClick={() => handleWithdraw(complaint._id)}
                                                    >
                                                        Withdraw
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <button
                        className="refresh-complaints-btn"
                        onClick={fetchMyComplaints}
                        disabled={complaintsLoading}
                    >
                        Refresh Complaints
                    </button>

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

                            <p>
                                <strong>AI-Detected Category:</strong>{" "}
                                {selectedComplaint.category}
                            </p>

                            <p>
                                <strong>Priority Level:</strong>{" "}
                                {selectedComplaint.priority}
                            </p>

                            <p>
                                <strong>Assigned Department:</strong>{" "}
                                {selectedComplaint.department}
                            </p>

                            <p>
                                <strong>AI Classification Reason:</strong>{" "}
                                {selectedComplaint.aiReason || "Not available"}
                            </p>

                            <p>
                                <strong>Current Status:</strong>{" "}
                                {selectedComplaint.status}
                            </p>

                            <div className="complaint-timeline">
                                <h3>Complaint Progress</h3>

                                <div className="timeline-item completed">
                                    <span className="timeline-dot"></span>
                                    <div>
                                        <strong>Complaint Submitted</strong>
                                        <p>Your complaint has been received.</p>
                                    </div>
                                </div>

                                <div className={`timeline-item ${
                                    ["In Progress", "Resolved"].includes(selectedComplaint.status)
                                        ? "completed"
                                        : ""
                                }`}>
                                    <span className="timeline-dot"></span>
                                    <div>
                                        <strong>Under Review</strong>
                                        <p>Your complaint is being reviewed.</p>
                                    </div>
                                </div>

                                <div className={`timeline-item ${
                                    ["In Progress", "Resolved"].includes(selectedComplaint.status)
                                        ? "completed"
                                        : ""
                                }`}>
                                    <span className="timeline-dot"></span>
                                    <div>
                                        <strong>In Progress</strong>
                                        <p>The department is working on your complaint.</p>
                                    </div>
                                </div>

                                <div className={`timeline-item ${
                                    selectedComplaint.status === "Resolved"
                                        ? "completed"
                                        : ""
                                }`}>
                                    <span className="timeline-dot"></span>
                                    <div>
                                        <strong>Resolved</strong>
                                        <p>Your complaint has been resolved.</p>
                                    </div>
                                </div>
                            </div>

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
}

export default CitizenDashboard;