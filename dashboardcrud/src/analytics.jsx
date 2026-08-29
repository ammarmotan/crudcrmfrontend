import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import home from "./home.module.css";
import Sidebar from "./Components/sidebar";

// MongoDB ObjectId ke pehle 4 bytes (8 hex chars) mein creation timestamp hota hai
const getDateFromObjectId = (id) => {
  if (!id || id.length < 8) return null;
  const timestamp = parseInt(id.substring(0, 8), 16) * 1000;
  return new Date(timestamp);
};

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export default function Analytics() {
  const [users, setUsers] = useState([]);
  const [userGrowth, setUserGrowth] = useState([]);
  const [roleDistribution, setRoleDistribution] = useState([]);
  const [monthlyRegistrations, setMonthlyRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getdata = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("http://localhost:5000/api/users_data");
      if (!res.ok) throw new Error("Failed to fetch users data");
      const data = await res.json();

      setUsers(data);
      computeAnalytics(data);
    } catch (err) {
      console.error("Analytics fetch error:", err);
      setError(err.message || "Something went wrong while loading analytics");
    } finally {
      setLoading(false);
    }
  };

  const computeAnalytics = (data) => {
    // --- Role Distribution ---
    const roleCounts = { Admin: 0, Manager: 0, Employee: 0 };
    data.forEach((user) => {
      if (roleCounts[user.Role] !== undefined) {
        roleCounts[user.Role] += 1;
      }
    });
    setRoleDistribution(
      Object.entries(roleCounts).map(([name, value]) => ({ name, value }))
    );

    // --- Monthly Registrations & Cumulative Growth ---
    const monthBuckets = {}; // key: "YYYY-M" -> count

    data.forEach((user) => {
      const date = getDateFromObjectId(user._id);
      if (!date) return;
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      monthBuckets[key] = (monthBuckets[key] || 0) + 1;
    });

    const sortedKeys = Object.keys(monthBuckets).sort((a, b) => {
      const [ay, am] = a.split("-").map(Number);
      const [by, bm] = b.split("-").map(Number);
      return ay === by ? am - bm : ay - by;
    });

    let cumulative = 0;
    const growth = [];
    const registrations = [];

    sortedKeys.forEach((key) => {
      const [year, monthIdx] = key.split("-").map(Number);
      const label = `${MONTH_NAMES[monthIdx]} ${year}`;
      const count = monthBuckets[key];

      cumulative += count;
      growth.push({ month: label, users: cumulative });
      registrations.push({ month: label, count });
    });

    setUserGrowth(growth);
    setMonthlyRegistrations(registrations);
  };

  useEffect(() => {
    const saved = localStorage.getItem("theme") || "system";
    let effective = saved;
    if (saved === "system") {
      effective = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", effective);
  }, []);

  useEffect(() => {
    getdata();
  }, []);

  const COLORS = ["#ff4d4d", "#ff944d", "#4da6ff"];

  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
      />
      <div className={home.container}>
        {/* Sidebar */}
        <div className={home.sidebar}>
          <div className={home.logo}>
            <h2>UserManager</h2>
            <p>Enterprise User Management</p>
          </div>
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className={home.mainContent}>
          <div className={home.header}>
            <h1>Analytics</h1>
            <p>Track growth, performance, and user trends</p>
          </div>

          {loading && (
            <div className={home.chartCard}>
              <p>Loading analytics...</p>
            </div>
          )}

          {error && !loading && (
            <div className={home.chartCard}>
              <p style={{ color: "#ff4d4d" }}>Error: {error}</p>
            </div>
          )}

          {!loading && !error && (
            <div className={home.chartsContainer}>
              {/* User Growth Chart */}
              <div className={home.chartCard}>
                <h3>User Growth Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={userGrowth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="users"
                      stroke="#ff4d4d"
                      strokeWidth={3}
                      dot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Role Distribution Chart */}
              <div className={home.chartCard}>
                <h3>Role Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={roleDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      label
                    >
                      {roleDistribution.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Monthly Registrations Bar Chart */}
              <div className={home.chartCard}>
                <h3>Monthly Registrations</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyRegistrations}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#4da6ff" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Total Users Summary */}
              <div className={home.chartCard}>
                <h3>Summary</h3>
                <p>Total Users: {users.length}</p>
                <p>Admins: {roleDistribution.find(r => r.name === "Admin")?.value || 0}</p>
                <p>Managers: {roleDistribution.find(r => r.name === "Manager")?.value || 0}</p>
                <p>Employees: {roleDistribution.find(r => r.name === "Employee")?.value || 0}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}