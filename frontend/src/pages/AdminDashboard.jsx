import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const API_BASE_URL = "http://localhost:5000/api";

const emptyBusForm = {
  name: "",
  from: "",
  to: "",
  price: "",
};

function AdminDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [activeTab, setActiveTab] = useState("overview");
  const [buses, setBuses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [settings, setSettings] = useState({});
  const [analytics, setAnalytics] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userActivity, setUserActivity] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingMaintenanceId, setEditingMaintenanceId] = useState(null);
  const [formData, setFormData] = useState(emptyBusForm);
  const [maintenanceForm, setMaintenanceForm] = useState({
    busId: "",
    type: "",
    description: "",
    startDate: "",
    endDate: "",
    cost: ""
  });
  const [settingForm, setSettingForm] = useState({
    key: "",
    value: "",
    type: "string"
  });
  const [query, setQuery] = useState({
    buses: "",
    bookings: "",
    users: "",
    maintenance: "",
  });
  const [loading, setLoading] = useState({
    dashboard: true,
    saveBus: false,
    deleteBus: null,
    bookingStatus: null,
    userAction: null,
    maintenance: false,
    settings: false,
  });

  const authHeaders = useMemo(
    () => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadAdminData();
    const interval = setInterval(loadAdminData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [navigate, token]);

  const loadAdminData = async () => {
    try {
      setLoading((current) => ({ ...current, dashboard: true }));

      const [busesRes, bookingsRes, usersRes, maintenanceRes, settingsRes, analyticsRes, statsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/buses`),
        fetch(`${API_BASE_URL}/book`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/auth/users`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/admin/maintenance`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/admin/settings`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/book/admin/analytics`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if ([busesRes, bookingsRes, usersRes].some((response) => response.status === 401)) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      if (!busesRes.ok || !bookingsRes.ok || !usersRes.ok) {
        throw new Error("Failed to fetch admin data");
      }

      const [busesData, bookingsData, usersData, maintenanceData, settingsData, analyticsData, statsData] = await Promise.all([
        busesRes.json(),
        bookingsRes.json(),
        usersRes.json(),
        maintenanceRes.ok ? maintenanceRes.json() : [],
        settingsRes.ok ? settingsRes.json() : {},
        analyticsRes.ok ? analyticsRes.json() : null,
        statsRes.ok ? statsRes.json() : null,
      ]);

      setBuses(Array.isArray(busesData) ? busesData : []);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setMaintenance(Array.isArray(maintenanceData) ? maintenanceData : []);
      setSettings(settingsData);
      setAnalytics(analyticsData);
      setDashboardStats(statsData);

      // Generate notifications
      generateNotifications(Array.isArray(bookingsData) ? bookingsData : [], Array.isArray(busesData) ? busesData : []);
    } catch (error) {
      console.error("Error loading admin data:", error);
      alert("Failed to load admin dashboard data.");
    } finally {
      setLoading((current) => ({ ...current, dashboard: false }));
    }
  };

  const generateNotifications = (bookingsData, busesData) => {
    const notifs = [];
    
    // Check for pending bookings
    const pendingCount = bookingsData.filter(b => b.status === 'pending').length;
    if (pendingCount > 0) {
      notifs.push({ id: 1, type: 'info', message: `${pendingCount} pending bookings awaiting confirmation` });
    }

    // Check for buses in maintenance
    const maintenanceBuses = busesData.filter(b => b.status === 'maintenance').length;
    if (maintenanceBuses > 0) {
      notifs.push({ id: 2, type: 'warning', message: `${maintenanceBuses} buses in maintenance` });
    }

    // Check for failed payments
    const failedPayments = bookingsData.filter(b => b.paymentStatus === 'failed').length;
    if (failedPayments > 0) {
      notifs.push({ id: 3, type: 'error', message: `${failedPayments} failed payment(s)` });
    }

    setNotifications(notifs);
  };

  const resetBusForm = () => {
    setEditingId(null);
    setFormData(emptyBusForm);
  };

  const handleBusSubmit = async () => {
    if (!formData.name || !formData.from || !formData.to || !formData.price) {
      alert("Please fill all bus fields.");
      return;
    }

    try {
      setLoading((current) => ({ ...current, saveBus: true }));

      const method = editingId ? "PUT" : "POST";
      const url = editingId
        ? `${API_BASE_URL}/buses/${editingId}`
        : `${API_BASE_URL}/buses`;

      const response = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
        }),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to save bus");
      }

      await loadAdminData();
      resetBusForm();
      alert(editingId ? "Bus updated successfully." : "Bus added successfully.");
    } catch (error) {
      console.error("Error saving bus:", error);
      alert("Unable to save bus details.");
    } finally {
      setLoading((current) => ({ ...current, saveBus: false }));
    }
  };

  const handleDeleteBus = async (busId) => {
    if (!window.confirm("Are you sure you want to delete this bus?")) {
      return;
    }

    try {
      setLoading((current) => ({ ...current, deleteBus: busId }));

      const response = await fetch(`${API_BASE_URL}/buses/${busId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to delete bus");
      }

      if (editingId === busId) {
        resetBusForm();
      }

      await loadAdminData();
      alert("Bus deleted successfully.");
    } catch (error) {
      console.error("Error deleting bus:", error);
      alert("Unable to delete bus.");
    } finally {
      setLoading((current) => ({ ...current, deleteBus: null }));
    }
  };

  const handleEditBus = (bus) => {
    setEditingId(bus.id);
    setActiveTab("buses");
    setFormData({
      name: bus.name ?? "",
      from: bus.from ?? "",
      to: bus.to ?? "",
      price: bus.price ?? "",
    });
  };

  // Booking management handlers
  const handleUpdateBookingStatus = async (bookingId, newStatus, paymentStatus) => {
    try {
      setLoading((current) => ({ ...current, bookingStatus: bookingId }));

      const response = await fetch(`${API_BASE_URL}/book/${bookingId}/status`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ status: newStatus, paymentStatus }),
      });

      if (!response.ok) throw new Error("Failed to update booking");

      await loadAdminData();
      alert("Booking status updated successfully.");
    } catch (error) {
      console.error("Error updating booking:", error);
      alert("Unable to update booking.");
    } finally {
      setLoading((current) => ({ ...current, bookingStatus: null }));
    }
  };

  const handleRefundBooking = async (bookingId, refundAmount) => {
    if (!window.confirm("Process refund for this booking?")) return;

    try {
      setLoading((current) => ({ ...current, bookingStatus: bookingId }));

      const response = await fetch(`${API_BASE_URL}/book/${bookingId}/cancel-with-refund`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ refundAmount }),
      });

      if (!response.ok) throw new Error("Failed to process refund");

      await loadAdminData();
      alert("Refund processed successfully.");
    } catch (error) {
      console.error("Error processing refund:", error);
      alert("Unable to process refund.");
    } finally {
      setLoading((current) => ({ ...current, bookingStatus: null }));
    }
  };

  // User management handlers
  const handleViewUserActivity = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users/${userId}/activity`, {
        headers: authHeaders,
      });

      if (!response.ok) throw new Error("Failed to fetch user activity");

      const activity = await response.json();
      setSelectedUser(userId);
      setUserActivity(activity);
    } catch (error) {
      console.error("Error fetching user activity:", error);
      alert("Unable to fetch user activity.");
    }
  };

  const handleDeactivateUser = async (userId) => {
    if (!window.confirm("Deactivate this user?")) return;

    try {
      setLoading((current) => ({ ...current, userAction: userId }));

      const response = await fetch(`${API_BASE_URL}/auth/users/${userId}/deactivate`, {
        method: "PUT",
        headers: authHeaders,
      });

      if (!response.ok) throw new Error("Failed to deactivate user");

      await loadAdminData();
      alert("User deactivated successfully.");
    } catch (error) {
      console.error("Error deactivating user:", error);
      alert("Unable to deactivate user.");
    } finally {
      setLoading((current) => ({ ...current, userAction: null }));
    }
  };

  const handleReactivateUser = async (userId) => {
    if (!window.confirm("Reactivate this user?")) return;

    try {
      setLoading((current) => ({ ...current, userAction: userId }));

      const response = await fetch(`${API_BASE_URL}/auth/users/${userId}/reactivate`, {
        method: "PUT",
        headers: authHeaders,
      });

      if (!response.ok) throw new Error("Failed to reactivate user");

      await loadAdminData();
      alert("User reactivated successfully.");
    } catch (error) {
      console.error("Error reactivating user:", error);
      alert("Unable to reactivate user.");
    } finally {
      setLoading((current) => ({ ...current, userAction: null }));
    }
  };

  // Maintenance handlers
  const handleScheduleMaintenance = async () => {
    if (!maintenanceForm.busId || !maintenanceForm.type || !maintenanceForm.startDate) {
      alert("Please fill required fields.");
      return;
    }

    try {
      setLoading((current) => ({ ...current, maintenance: true }));

      const response = await fetch(`${API_BASE_URL}/admin/maintenance`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(maintenanceForm),
      });

      if (!response.ok) throw new Error("Failed to schedule maintenance");

      await loadAdminData();
      setMaintenanceForm({
        busId: "",
        type: "",
        description: "",
        startDate: "",
        endDate: "",
        cost: ""
      });
      alert("Maintenance scheduled successfully.");
    } catch (error) {
      console.error("Error scheduling maintenance:", error);
      alert("Unable to schedule maintenance.");
    } finally {
      setLoading((current) => ({ ...current, maintenance: false }));
    }
  };

  const handleUpdateMaintenanceStatus = async (maintenanceId, newStatus, endDate) => {
    try {
      setLoading((current) => ({ ...current, maintenance: true }));

      const response = await fetch(`${API_BASE_URL}/admin/maintenance/${maintenanceId}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ status: newStatus, endDate }),
      });

      if (!response.ok) throw new Error("Failed to update maintenance");

      await loadAdminData();
      alert("Maintenance status updated.");
    } catch (error) {
      console.error("Error updating maintenance:", error);
      alert("Unable to update maintenance.");
    } finally {
      setLoading((current) => ({ ...current, maintenance: false }));
    }
  };

  // Settings handlers
  const handleSaveSetting = async () => {
    if (!settingForm.key || settingForm.value === "") {
      alert("Please fill all fields.");
      return;
    }

    try {
      setLoading((current) => ({ ...current, settings: true }));

      const response = await fetch(`${API_BASE_URL}/admin/settings`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify(settingForm),
      });

      if (!response.ok) throw new Error("Failed to save setting");

      await loadAdminData();
      setSettingForm({ key: "", value: "", type: "string" });
      alert("Setting saved successfully.");
    } catch (error) {
      console.error("Error saving setting:", error);
      alert("Unable to save setting.");
    } finally {
      setLoading((current) => ({ ...current, settings: false }));
    }
  };

  // Export handlers
  const handleExportBookings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/export/bookings`, {
        headers: authHeaders,
      });

      if (!response.ok) throw new Error("Failed to export");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "bookings.csv";
      link.click();
    } catch (error) {
      console.error("Error exporting:", error);
      alert("Unable to export bookings.");
    }
  };

  const handleExportUsers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/export/users`, {
        headers: authHeaders,
      });

      if (!response.ok) throw new Error("Failed to export");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "users.csv";
      link.click();
    } catch (error) {
      console.error("Error exporting:", error);
      alert("Unable to export users.");
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);

  const stats = useMemo(() => {
    const totalRevenue = bookings.reduce((sum, booking) => {
      const seatCount = Array.isArray(booking.seats) ? booking.seats.length : 0;
      const ticketPrice = Number(booking.Bus?.price) || 0;
      return sum + seatCount * ticketPrice;
    }, 0);

    const totalSeatsBooked = bookings.reduce((sum, booking) => {
      const seatCount = Array.isArray(booking.seats) ? booking.seats.length : 0;
      return sum + seatCount;
    }, 0);

    const routes = new Set(
      buses.map((bus) => `${String(bus.from || "").trim()}-${String(bus.to || "").trim()}`)
    );

    return {
      buses: buses.length,
      bookings: bookings.length,
      users: users.length,
      revenue: totalRevenue,
      seats: totalSeatsBooked,
      routes: Array.from(routes).filter(Boolean).length,
    };
  }, [buses, bookings, users]);

  const bookingsByUser = useMemo(
    () =>
      bookings.reduce((accumulator, booking) => {
        const userId = booking.User?.id;
        if (!userId) {
          return accumulator;
        }

        accumulator[userId] = (accumulator[userId] || 0) + 1;
        return accumulator;
      }, {}),
    [bookings]
  );

  const filteredBuses = useMemo(() => {
    const search = query.buses.trim().toLowerCase();
    if (!search) {
      return buses;
    }

    return buses.filter((bus) =>
      [bus.name, bus.from, bus.to].some((value) =>
        String(value || "").toLowerCase().includes(search)
      )
    );
  }, [buses, query.buses]);

  const filteredBookings = useMemo(() => {
    const search = query.bookings.trim().toLowerCase();
    if (!search) {
      return bookings;
    }

    return bookings.filter((booking) => {
      const seatText = Array.isArray(booking.seats) ? booking.seats.join(", ") : "";
      const routeText = `${booking.Bus?.from || ""} ${booking.Bus?.to || ""}`;

      return [
        booking.id,
        booking.User?.name,
        booking.User?.email,
        booking.Bus?.name,
        routeText,
        seatText,
      ].some((value) => String(value || "").toLowerCase().includes(search));
    });
  }, [bookings, query.bookings]);

  const filteredUsers = useMemo(() => {
    const search = query.users.trim().toLowerCase();
    if (!search) {
      return users;
    }

    return users.filter((user) =>
      [user.name, user.email, user.id].some((value) =>
        String(value || "").toLowerCase().includes(search)
      )
    );
  }, [users, query.users]);

  const topRoutes = useMemo(() => {
    const routeMap = bookings.reduce((accumulator, booking) => {
      const from = booking.Bus?.from;
      const to = booking.Bus?.to;

      if (!from || !to) {
        return accumulator;
      }

      const label = `${from} -> ${to}`;
      const seatCount = Array.isArray(booking.seats) ? booking.seats.length : 0;

      if (!accumulator[label]) {
        accumulator[label] = { route: label, bookings: 0, seats: 0 };
      }

      accumulator[label].bookings += 1;
      accumulator[label].seats += seatCount;
      return accumulator;
    }, {});

    return Object.values(routeMap)
      .sort((first, second) => second.bookings - first.bookings)
      .slice(0, 5);
  }, [bookings]);

  const filteredMaintenance = useMemo(() => {
    const search = query.maintenance.trim().toLowerCase();
    if (!search) {
      return maintenance;
    }

    return maintenance.filter((m) =>
      [m.type, m.description, m.Bus?.name].some((value) =>
        String(value || "").toLowerCase().includes(search)
      )
    );
  }, [maintenance, query.maintenance]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#FF6B6B', '#845EC2', '#D65DB1'];

  const menuItems = [
    { id: "overview", label: "Overview" },
    { id: "buses", label: "Manage Buses" },
    { id: "bookings", label: "Bookings" },
    { id: "users", label: "Users" },
    { id: "analytics", label: "Analytics" },
    { id: "maintenance", label: "Maintenance" },
    { id: "payments", label: "Payments" },
    { id: "settings", label: "Settings" },
  ];

  const renderMetricCard = (title, value, subtitle, accentClass) => (
    <div className="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-100">
      <div className={`mb-4 h-2 w-16 rounded-full ${accentClass}`}></div>
      <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#eef2ff,_#fdf2f8_45%,_#fff7ed_100%)] p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="rounded-3xl bg-slate-900 px-6 py-8 text-white shadow-2xl md:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">
                Travel Easy Admin
              </p>
              <h1 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">
                Control center for buses, bookings, and users
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
                Track the whole system from one place, keep routes updated, and monitor
                booking activity without leaving the admin menu.
              </p>
            </div>

            <button
              onClick={loadAdminData}
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100"
            >
              Refresh Data
            </button>
          </div>
        </section>

        {notifications.length > 0 && (
          <section className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`rounded-xl px-4 py-3 text-white ${
                  notif.type === 'error'
                    ? 'bg-rose-600'
                    : notif.type === 'warning'
                    ? 'bg-amber-600'
                    : 'bg-blue-600'
                }`}
              >
                {notif.message}
              </div>
            ))}
          </section>
        )}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {renderMetricCard("Total Buses", stats.buses, `${stats.routes} active routes`, "bg-indigo-500")}
          {renderMetricCard("Total Bookings", stats.bookings, `${stats.seats} seats booked`, "bg-pink-500")}
          {renderMetricCard("Total Users", stats.users, "Registered customer accounts", "bg-emerald-500")}
          {renderMetricCard("Revenue", formatCurrency(stats.revenue), "Based on booked seats", "bg-amber-500")}
        </section>

        <section className="flex flex-wrap gap-3">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
                activeTab === item.id
                  ? "bg-slate-900 text-white shadow-lg"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </section>

        {loading.dashboard ? (
          <section className="rounded-3xl bg-white p-10 text-center shadow-lg">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900"></div>
            <p className="mt-4 text-slate-600">Loading admin data...</p>
          </section>
        ) : (
          <>
            {activeTab === "overview" && (
              <section className="grid gap-6 xl:grid-cols-[1.5fr,1fr]">
                <div className="rounded-3xl bg-white p-6 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Recent bookings</h2>
                      <p className="text-sm text-slate-500">
                        Quick snapshot of the latest customer activity
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("bookings")}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                    >
                      Open Bookings
                    </button>
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left">
                      <thead className="border-b border-slate-200 text-sm text-slate-500">
                        <tr>
                          <th className="pb-3 font-semibold">Booking</th>
                          <th className="pb-3 font-semibold">User</th>
                          <th className="pb-3 font-semibold">Bus</th>
                          <th className="pb-3 font-semibold">Seats</th>
                          <th className="pb-3 font-semibold">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.slice(0, 6).map((booking) => {
                          const seatCount = Array.isArray(booking.seats) ? booking.seats.length : 0;
                          const total = seatCount * (Number(booking.Bus?.price) || 0);

                          return (
                            <tr key={booking.id} className="border-b border-slate-100">
                              <td className="py-4 font-semibold text-slate-800">#{booking.id}</td>
                              <td className="py-4 text-slate-600">
                                {booking.User?.name || booking.User?.email || "Unknown user"}
                              </td>
                              <td className="py-4 text-slate-600">
                                {booking.Bus?.name || "Unknown bus"}
                              </td>
                              <td className="py-4 text-slate-600">{seatCount}</td>
                              <td className="py-4 font-semibold text-emerald-600">
                                {formatCurrency(total)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-3xl bg-white p-6 shadow-lg">
                    <h2 className="text-2xl font-bold text-slate-900">Top routes</h2>
                    <p className="text-sm text-slate-500">Most booked route combinations right now</p>

                    <div className="mt-6 space-y-4">
                      {topRoutes.length === 0 ? (
                        <p className="text-sm text-slate-500">No route activity available yet.</p>
                      ) : (
                        topRoutes.map((route) => (
                          <div
                            key={route.route}
                            className="rounded-2xl bg-slate-50 px-4 py-4 ring-1 ring-slate-100"
                          >
                            <p className="font-semibold text-slate-900">{route.route}</p>
                            <p className="mt-1 text-sm text-slate-500">
                              {route.bookings} bookings, {route.seats} seats sold
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-3xl bg-white p-6 shadow-lg">
                    <h2 className="text-2xl font-bold text-slate-900">Quick actions</h2>
                    <div className="mt-6 grid gap-3">
                      <button
                        onClick={() => setActiveTab("buses")}
                        className="rounded-xl bg-indigo-600 px-4 py-3 text-left font-semibold text-white"
                      >
                        Add or edit buses
                      </button>
                      <button
                        onClick={() => setActiveTab("users")}
                        className="rounded-xl bg-emerald-600 px-4 py-3 text-left font-semibold text-white"
                      >
                        Review registered users
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "buses" && (
              <section className="space-y-6">
                <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-lg">
                  <h2 className="text-2xl font-bold">
                    {editingId ? "Edit bus details" : "Add a new bus"}
                  </h2>
                  <p className="mt-2 text-sm text-slate-300">
                    Update route information, pricing, and bus names from the admin menu.
                  </p>

                  <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                    <input
                      placeholder="Bus name"
                      value={formData.name}
                      onChange={(event) =>
                        setFormData((current) => ({ ...current, name: event.target.value }))
                      }
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none placeholder:text-slate-400"
                    />
                    <input
                      placeholder="From"
                      value={formData.from}
                      onChange={(event) =>
                        setFormData((current) => ({ ...current, from: event.target.value }))
                      }
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none placeholder:text-slate-400"
                    />
                    <input
                      placeholder="To"
                      value={formData.to}
                      onChange={(event) =>
                        setFormData((current) => ({ ...current, to: event.target.value }))
                      }
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none placeholder:text-slate-400"
                    />
                    <input
                      type="number"
                      placeholder="Price"
                      value={formData.price}
                      onChange={(event) =>
                        setFormData((current) => ({ ...current, price: event.target.value }))
                      }
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none placeholder:text-slate-400"
                    />
                    <button
                      onClick={handleBusSubmit}
                      disabled={loading.saveBus}
                      className="rounded-xl bg-emerald-500 px-4 py-3 font-bold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {loading.saveBus ? "Saving..." : editingId ? "Update Bus" : "Add Bus"}
                    </button>
                  </div>

                  {editingId ? (
                    <button
                      onClick={resetBusForm}
                      className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white"
                    >
                      Cancel edit
                    </button>
                  ) : null}
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-lg">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Bus inventory</h2>
                      <p className="text-sm text-slate-500">Search and manage available routes</p>
                    </div>
                    <input
                      value={query.buses}
                      onChange={(event) =>
                        setQuery((current) => ({ ...current, buses: event.target.value }))
                      }
                      placeholder="Search by bus, origin, or destination"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none md:max-w-md"
                    />
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left">
                      <thead className="border-b border-slate-200 text-sm text-slate-500">
                        <tr>
                          <th className="pb-3 font-semibold">Bus name</th>
                          <th className="pb-3 font-semibold">From</th>
                          <th className="pb-3 font-semibold">To</th>
                          <th className="pb-3 font-semibold">Price</th>
                          <th className="pb-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBuses.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="py-8 text-center text-slate-500">
                              No buses match the current search.
                            </td>
                          </tr>
                        ) : (
                          filteredBuses.map((bus) => (
                            <tr key={bus.id} className="border-b border-slate-100">
                              <td className="py-4 font-semibold text-slate-900">{bus.name}</td>
                              <td className="py-4 text-slate-600">{bus.from}</td>
                              <td className="py-4 text-slate-600">{bus.to}</td>
                              <td className="py-4 font-semibold text-indigo-600">
                                {formatCurrency(bus.price)}
                              </td>
                              <td className="py-4 text-right">
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => handleEditBus(bus)}
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteBus(bus.id)}
                                    disabled={loading.deleteBus === bus.id}
                                    className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                                  >
                                    {loading.deleteBus === bus.id ? "Deleting..." : "Delete"}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "bookings" && (
              <section className="rounded-3xl bg-white p-6 shadow-lg">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">All bookings</h2>
                    <p className="text-sm text-slate-500">
                      Monitor tickets, routes, customers, and revenue
                    </p>
                  </div>
                  <input
                    value={query.bookings}
                    onChange={(event) =>
                      setQuery((current) => ({ ...current, bookings: event.target.value }))
                    }
                    placeholder="Search by booking, user, bus, route, or seat"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none md:max-w-md"
                  />
                </div>

                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="border-b border-slate-200 text-sm text-slate-500">
                      <tr>
                        <th className="pb-3 font-semibold">Booking</th>
                        <th className="pb-3 font-semibold">Customer</th>
                        <th className="pb-3 font-semibold">Bus</th>
                        <th className="pb-3 font-semibold">Route</th>
                        <th className="pb-3 font-semibold">Seats</th>
                        <th className="pb-3 font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="py-8 text-center text-slate-500">
                            No bookings match the current search.
                          </td>
                        </tr>
                      ) : (
                        filteredBookings.map((booking) => {
                          const seatCount = Array.isArray(booking.seats) ? booking.seats.length : 0;
                          const total = seatCount * (Number(booking.Bus?.price) || 0);

                          return (
                            <tr key={booking.id} className="border-b border-slate-100">
                              <td className="py-4 font-semibold text-slate-900">#{booking.id}</td>
                              <td className="py-4 text-slate-600">
                                <p className="font-semibold text-slate-800">
                                  {booking.User?.name || "Unknown user"}
                                </p>
                                <p className="text-sm text-slate-500">
                                  {booking.User?.email || "No email"}
                                </p>
                              </td>
                              <td className="py-4 text-slate-600">{booking.Bus?.name || "N/A"}</td>
                              <td className="py-4 text-slate-600">
                                {booking.Bus?.from || "N/A"} to {booking.Bus?.to || "N/A"}
                              </td>
                              <td className="py-4 text-slate-600">
                                {seatCount > 0 ? booking.seats.join(", ") : "N/A"}
                              </td>
                              <td className="py-4 font-semibold text-emerald-600">
                                {formatCurrency(total)}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "users" && (
              <section className="rounded-3xl bg-white p-6 shadow-lg">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Registered users</h2>
                    <p className="text-sm text-slate-500">
                      View customer accounts and booking activity
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={query.users}
                      onChange={(event) =>
                        setQuery((current) => ({ ...current, users: event.target.value }))
                      }
                      placeholder="Search by name, email, or user id"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none md:max-w-md"
                    />
                    <button
                      onClick={handleExportUsers}
                      className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"
                    >
                      Download CSV
                    </button>
                  </div>
                </div>

                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="border-b border-slate-200 text-sm text-slate-500">
                      <tr>
                        <th className="pb-3 font-semibold">User ID</th>
                        <th className="pb-3 font-semibold">Name</th>
                        <th className="pb-3 font-semibold">Email</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold">Bookings</th>
                        <th className="pb-3 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="py-8 text-center text-slate-500">
                            No users match the current search.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((user) => (
                          <tr key={user.id} className="border-b border-slate-100">
                            <td className="py-4 font-semibold text-slate-900">#{user.id}</td>
                            <td className="py-4 text-slate-700">{user.name}</td>
                            <td className="py-4 text-slate-600">{user.email}</td>
                            <td className="py-4">
                              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                {user.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="py-4 font-semibold text-indigo-600">
                              {user.bookingCount || 0}
                            </td>
                            <td className="py-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => handleViewUserActivity(user.id)}
                                  className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
                                >
                                  View Activity
                                </button>
                                {user.isActive ? (
                                  <button
                                    onClick={() => handleDeactivateUser(user.id)}
                                    disabled={loading.userAction === user.id}
                                    className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                                  >
                                    Deactivate
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleReactivateUser(user.id)}
                                    disabled={loading.userAction === user.id}
                                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                                  >
                                    Reactivate
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {userActivity && (
                  <div className="mt-8 rounded-3xl bg-slate-50 p-6">
                    <h3 className="text-2xl font-bold text-slate-900">User Activity: {userActivity.user.name}</h3>
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                      <div className="rounded-xl bg-white p-4">
                        <p className="text-sm text-slate-500">Total Bookings</p>
                        <p className="mt-2 text-3xl font-bold">{userActivity.totalBookings}</p>
                      </div>
                      <div className="rounded-xl bg-white p-4">
                        <p className="text-sm text-slate-500">Total Spent</p>
                        <p className="mt-2 text-3xl font-bold">₹{userActivity.totalSpent.toFixed(0)}</p>
                      </div>
                      <div className="rounded-xl bg-white p-4">
                        <p className="text-sm text-slate-500">Joined</p>
                        <p className="mt-2 text-lg font-bold">{new Date(userActivity.user.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {activeTab === "analytics" && (
              <section className="space-y-6">
                <div className="rounded-3xl bg-white p-6 shadow-lg">
                  <h2 className="text-2xl font-bold text-slate-900">Revenue Trends</h2>
                  {analytics?.totalRevenue !== undefined ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={[{ 
                        name: "Total Revenue", 
                        value: analytics.totalRevenue,
                        bookings: analytics.totalBookings 
                      }]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <p className="text-slate-500">No data available</p>}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-3xl bg-white p-6 shadow-lg">
                    <h2 className="text-2xl font-bold text-slate-900">Booking Status Distribution</h2>
                    {analytics?.bookingsByStatus ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={Object.entries(analytics.bookingsByStatus).map(([k, v]) => ({ name: k, value: v }))}
                            cx="50%" cy="50%" labelLine={false} label fill="#8884d8"
                          >
                            {Object.entries(analytics.bookingsByStatus).map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : <p className="text-slate-500">No data available</p>}
                  </div>

                  <div className="rounded-3xl bg-white p-6 shadow-lg">
                    <h2 className="text-2xl font-bold text-slate-900">Payment Status</h2>
                    {analytics?.paymentsByStatus ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={Object.entries(analytics.paymentsByStatus).map(([k, v]) => ({ name: k, value: v }))}
                            cx="50%" cy="50%" labelLine={false} label fill="#82ca9d"
                          >
                            {Object.entries(analytics.paymentsByStatus).map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : <p className="text-slate-500">No data available</p>}
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-lg">
                  <h2 className="text-2xl font-bold text-slate-900">Analytics Summary</h2>
                  <div className="mt-6 grid gap-4 md:grid-cols-4">
                    <div className="rounded-xl bg-indigo-50 p-4">
                      <p className="text-sm text-slate-600">Total Revenue</p>
                      <p className="mt-2 text-2xl font-bold text-indigo-600">₹{analytics?.totalRevenue?.toFixed(0) || 0}</p>
                    </div>
                    <div className="rounded-xl bg-emerald-50 p-4">
                      <p className="text-sm text-slate-600">Total Bookings</p>
                      <p className="mt-2 text-2xl font-bold text-emerald-600">{analytics?.totalBookings || 0}</p>
                    </div>
                    <div className="rounded-xl bg-rose-50 p-4">
                      <p className="text-sm text-slate-600">Refunded Amount</p>
                      <p className="mt-2 text-2xl font-bold text-rose-600">₹{analytics?.totalRefunded?.toFixed(0) || 0}</p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-4">
                      <p className="text-sm text-slate-600">Pending Payments</p>
                      <p className="mt-2 text-2xl font-bold text-amber-600">{analytics?.paymentsByStatus?.pending || 0}</p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "maintenance" && (
              <section className="space-y-6">
                <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-lg">
                  <h2 className="text-2xl font-bold">Schedule Bus Maintenance</h2>
                  
                  <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-6">
                    <select
                      value={maintenanceForm.busId}
                      onChange={(e) => setMaintenanceForm({...maintenanceForm, busId: e.target.value})}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                    >
                      <option value="">Select Bus</option>
                      {buses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                    <input
                      placeholder="Type (e.g., Regular Checkup)"
                      value={maintenanceForm.type}
                      onChange={(e) => setMaintenanceForm({...maintenanceForm, type: e.target.value})}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                    />
                    <input
                      type="date"
                      value={maintenanceForm.startDate}
                      onChange={(e) => setMaintenanceForm({...maintenanceForm, startDate: e.target.value})}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                    />
                    <input
                      type="date"
                      value={maintenanceForm.endDate}
                      onChange={(e) => setMaintenanceForm({...maintenanceForm, endDate: e.target.value})}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                    />
                    <input
                      type="number"
                      placeholder="Cost"
                      value={maintenanceForm.cost}
                      onChange={(e) => setMaintenanceForm({...maintenanceForm, cost: e.target.value})}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                    />
                    <button
                      onClick={handleScheduleMaintenance}
                      disabled={loading.maintenance}
                      className="rounded-xl bg-emerald-500 px-4 py-3 font-bold disabled:opacity-50"
                    >
                      {loading.maintenance ? "Scheduling..." : "Schedule"}
                    </button>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-lg">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Maintenance Records</h2>
                    <input
                      type="text"
                      value={query.maintenance}
                      onChange={(e) => setQuery({...query, maintenance: e.target.value})}
                      placeholder="Search maintenance records..."
                      className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 md:max-w-md"
                    />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left">
                      <thead className="border-b border-slate-200 text-sm text-slate-500">
                        <tr>
                          <th className="pb-3 font-semibold">Bus</th>
                          <th className="pb-3 font-semibold">Type</th>
                          <th className="pb-3 font-semibold">Start Date</th>
                          <th className="pb-3 font-semibold">End Date</th>
                          <th className="pb-3 font-semibold">Status</th>
                          <th className="pb-3 font-semibold">Cost</th>
                          <th className="pb-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredMaintenance.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="py-8 text-center text-slate-500">
                              No maintenance records found.
                            </td>
                          </tr>
                        ) : (
                          filteredMaintenance.map((m) => (
                            <tr key={m.id} className="border-b border-slate-100">
                              <td className="py-4 font-semibold">{m.Bus?.name}</td>
                              <td className="py-4">{m.type}</td>
                              <td className="py-4">{new Date(m.startDate).toLocaleDateString()}</td>
                              <td className="py-4">{m.endDate ? new Date(m.endDate).toLocaleDateString() : "-"}</td>
                              <td className="py-4">
                                <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${m.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : m.status === 'in-progress' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'}`}>
                                  {m.status}
                                </span>
                              </td>
                              <td className="py-4 font-semibold">₹{m.cost}</td>
                              <td className="py-4 text-right">
                                {m.status !== 'completed' && (
                                  <button
                                    onClick={() => handleUpdateMaintenanceStatus(m.id, m.status === 'scheduled' ? 'in-progress' : 'completed', new Date().toISOString())}
                                    disabled={loading.maintenance}
                                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
                                  >
                                    Update
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "payments" && (
              <section className="rounded-3xl bg-white p-6 shadow-lg">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Payment Management</h2>
                
                <div className="grid gap-6 md:grid-cols-4 mb-6">
                  <div className="rounded-xl bg-emerald-50 p-4">
                    <p className="text-sm text-slate-600">Completed Payments</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-600">{bookings.filter(b => b.paymentStatus === 'completed').length}</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-4">
                    <p className="text-sm text-slate-600">Pending Payments</p>
                    <p className="mt-2 text-2xl font-bold text-amber-600">{bookings.filter(b => b.paymentStatus === 'pending').length}</p>
                  </div>
                  <div className="rounded-xl bg-rose-50 p-4">
                    <p className="text-sm text-slate-600">Failed Payments</p>
                    <p className="mt-2 text-2xl font-bold text-rose-600">{bookings.filter(b => b.paymentStatus === 'failed').length}</p>
                  </div>
                  <div className="rounded-xl bg-indigo-50 p-4">
                    <p className="text-sm text-slate-600">Refunded</p>
                    <p className="mt-2 text-2xl font-bold text-indigo-600">{bookings.filter(b => b.paymentStatus === 'refunded').length}</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px] text-left">
                    <thead className="border-b border-slate-200 text-sm text-slate-500">
                      <tr>
                        <th className="pb-3 font-semibold">Booking ID</th>
                        <th className="pb-3 font-semibold">Customer</th>
                        <th className="pb-3 font-semibold">Amount</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold">Refunded</th>
                        <th className="pb-3 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking) => {
                        const seatCount = Array.isArray(booking.seats) ? booking.seats.length : 0;
                        const amount = seatCount * (Number(booking.Bus?.price) || 0);
                        return (
                          <tr key={booking.id} className="border-b border-slate-100">
                            <td className="py-4 font-semibold">#{booking.id}</td>
                            <td className="py-4">{booking.User?.name}</td>
                            <td className="py-4 font-semibold">₹{amount.toFixed(0)}</td>
                            <td className="py-4">
                              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${booking.paymentStatus === 'completed' ? 'bg-emerald-100 text-emerald-700' : booking.paymentStatus === 'failed' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
                                {booking.paymentStatus}
                              </span>
                            </td>
                            <td className="py-4">₹{Number(booking.refundAmount || 0).toFixed(0)}</td>
                            <td className="py-4 text-right">
                              {booking.paymentStatus === 'completed' && (
                                <button
                                  onClick={() => handleRefundBooking(booking.id, amount)}
                                  disabled={loading.bookingStatus === booking.id}
                                  className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white"
                                >
                                  Refund
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "settings" && (
              <section className="space-y-6">
                <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-lg">
                  <h2 className="text-2xl font-bold">Add/Update Setting</h2>
                  
                  <div className="mt-6 grid gap-4 md:grid-cols-5">
                    <input
                      placeholder="Setting Key (e.g., currency)"
                      value={settingForm.key}
                      onChange={(e) => setSettingForm({...settingForm, key: e.target.value})}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                    />
                    <input
                      placeholder="Value"
                      value={settingForm.value}
                      onChange={(e) => setSettingForm({...settingForm, value: e.target.value})}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                    />
                    <select
                      value={settingForm.type}
                      onChange={(e) => setSettingForm({...settingForm, type: e.target.value})}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                    >
                      <option value="string">String</option>
                      <option value="number">Number</option>
                      <option value="boolean">Boolean</option>
                      <option value="json">JSON</option>
                    </select>
                    <button
                      onClick={handleSaveSetting}
                      disabled={loading.settings}
                      className="rounded-xl bg-emerald-500 px-4 py-3 font-bold disabled:opacity-50"
                    >
                      {loading.settings ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={handleExportBookings}
                      className="rounded-xl bg-indigo-500 px-4 py-3 font-bold"
                    >
                      Export Bookings
                    </button>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-lg">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">Current Settings</h2>
                  
                  <div className="grid gap-4 md:grid-cols-2">
                    {Object.entries(settings).map(([key, value]) => (
                      <div key={key} className="rounded-xl bg-slate-50 p-4">
                        <p className="font-semibold text-slate-900">{key}</p>
                        <p className="mt-2 text-slate-600">{typeof value === 'object' ? JSON.stringify(value) : String(value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
