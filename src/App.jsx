import { useState, useMemo, useRef, useEffect, Fragment } from "react";
import {
  Search, Plus, Home, CalendarDays, LayoutGrid, Users, Settings, ChevronDown,
  ArrowLeft, Bell, Printer, ArrowUpRight, ArrowDownRight, Wand2, ChevronLeft, ChevronRight,
  MessageCircle, X, Send, Check, BarChart3, MapPin, TrendingUp, Sparkles, Building2, Star, ArrowUpDown,
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

/* ---------- dummy data ---------- */
const PROPERTIES = [
  { id: "WS-1001", name: "Mango Meadows 3BHK Villa", loc: "Lonavala, Maharashtra", status: "Active", occ: 82, basePrice: 7499 },
  { id: "WS-1002", name: "Riverstone 4BHK with Pvt Pool", loc: "Karjat, Maharashtra", status: "Active", occ: 64, basePrice: 10999 },
  { id: "WS-1003", name: "Cedar Crest 2BHK Cottage", loc: "Mahabaleshwar, Maharashtra", status: "Active", occ: 91, basePrice: 5499 },
  { id: "WS-1004", name: "Palm Hollow Villa", loc: "Alibaug, Maharashtra", status: "Active", occ: 45, basePrice: 8999 },
  { id: "WS-1005", name: "Bluewave 3BHK Beach House", loc: "Goa", status: "Active", occ: 73, basePrice: 9499 },
  { id: "WS-1006", name: "Hilltop Nest 4BHK", loc: "Panchgani, Maharashtra", status: "Inactive", occ: 0, basePrice: 11999 },
  { id: "WS-1007", name: "Orchid Glen 2BHK", loc: "Lonavala, Maharashtra", status: "Active", occ: 58, basePrice: 4999 },
  { id: "WS-1008", name: "Stonebridge Villa", loc: "Igatpuri, Maharashtra", status: "Active", occ: 67, basePrice: 7999 },
];

const STATUS_OPTIONS = ["Active", "Inactive", "All"];

const CHANNELS = {
  Direct: "#1F6F54",
  "Booking.com": "#1E5FA8",
  Airbnb: "#C9416B",
  MakeMyTrip: "#D9762B",
  Agoda: "#7A4FC9",
  Phone: "#8A8475",
};

const RESERVATIONS = [
  { guest: "Aarav Mehta", checkin: "01 Jul", checkout: "03 Jul", room: "Entire Villa", status: "Confirmed", amount: "₹15,998", source: "Direct" },
  { guest: "Priya Nair", checkin: "02 Jul", checkout: "04 Jul", room: "Entire Villa", status: "Confirmed", amount: "₹15,998", source: "Booking.com" },
  { guest: "Rohan Kulkarni", checkin: "04 Jul", checkout: "05 Jul", room: "Entire Villa", status: "Pending", amount: "₹9,499", source: "Airbnb" },
  { guest: "Sneha Iyer", checkin: "06 Jul", checkout: "08 Jul", room: "Entire Villa", status: "Confirmed", amount: "₹17,200", source: "MakeMyTrip" },
  { guest: "Kabir Shah", checkin: "08 Jul", checkout: "09 Jul", room: "Entire Villa", status: "Confirmed", amount: "₹8,700", source: "Agoda" },
];

const OCC_TREND = [
  { day: "Mon", occ: 58 }, { day: "Tue", occ: 33 }, { day: "Wed", occ: 75 },
  { day: "Thu", occ: 75 }, { day: "Fri", occ: 83 }, { day: "Sat", occ: 8 }, { day: "Sun", occ: 58 },
];

const REVENUE_TREND = [
  { day: "Mon", revenue: 7999 }, { day: "Tue", revenue: 7999 }, { day: "Wed", revenue: 14998 },
  { day: "Thu", revenue: 11998 }, { day: "Fri", revenue: 19999 }, { day: "Sat", revenue: 0 }, { day: "Sun", revenue: 9999 },
];

const CHANNEL_MIX = [
  { name: "Direct", value: 38 },
  { name: "Booking.com", value: 27 },
  { name: "Airbnb", value: 18 },
  { name: "MakeMyTrip", value: 11 },
  { name: "Agoda", value: 6 },
];

const GUESTS = [
  { name: "Aarav Mehta", phone: "+91 98765 43210", email: "aarav.mehta@mail.com", stays: 3, lastStay: "12 Jun 2026", spend: 41200, tag: "Repeat" },
  { name: "Priya Nair", phone: "+91 91234 56780", email: "priya.nair@mail.com", stays: 1, lastStay: "02 Jul 2026", spend: 15998, tag: "New" },
  { name: "Rohan Kulkarni", phone: "+91 99887 76655", email: "rohan.k@mail.com", stays: 2, lastStay: "04 Jul 2026", spend: 18900, tag: "Repeat" },
  { name: "Sneha Iyer", phone: "+91 90011 22334", email: "sneha.iyer@mail.com", stays: 1, lastStay: "06 Jul 2026", spend: 17200, tag: "New" },
  { name: "Kabir Shah", phone: "+91 98123 45678", email: "kabir.shah@mail.com", stays: 5, lastStay: "08 Jul 2026", spend: 62300, tag: "VIP" },
];

const NOTIFICATIONS = [
  { title: "New booking confirmed", detail: "Kabir Shah booked Entire Villa for 08–09 Jul", time: "12m ago" },
  { title: "Payment received", detail: "₹15,998 captured for Priya Nair's reservation", time: "1h ago" },
  { title: "Rate alert", detail: "Your Sat rate is 22% below nearby comp set", time: "3h ago" },
  { title: "Review posted", detail: "Aarav Mehta left a 5★ review on Booking.com", time: "1d ago" },
];

const DAYS = ["29 Jun", "30 Jun", "1 Jul", "2 Jul", "3 Jul", "4 Jul", "5 Jul"];

function genCalendarRow(base) {
  return DAYS.map((_, i) => ({
    price: base + (i % 3 === 2 ? 2000 : 0) + (i === 5 ? 3000 : 0),
    avail: i === 5 ? 0 : 1,
  }));
}

/* ---------- shared bits ---------- */
const COLORS = {
  bg: "#F3EFE6", panel: "#FFFDF8", border: "#E7E2D6", ink: "#2B2A28",
  mute: "#8A8478", muteSoft: "#A0998A", green: "#1F6F54", greenSoft: "#EAF2EC",
  amber: "#C98A2C", amberSoft: "#FBF1E3", red: "#B5482A", sidebar: "#2B2A28",
};

/* ---------- responsive hook ---------- */
function useIsMobile(breakpoint = 600) {
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < breakpoint);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", onResize);
    onResize();
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);
  return isMobile;
}

function Sidebar({ active, onNav, isMobile }) {
  const items = [
    { key: "group", icon: Home, label: "Dashboard" },
    { key: "calendar", icon: CalendarDays, label: "Calendar" },
    { key: "hotel", icon: LayoutGrid, label: "Property" },
    { key: "reports", icon: BarChart3, label: "Reports" },
    { key: "guests", icon: Users, label: "Guests" },
    { key: "settings", icon: Settings, label: "Settings" },
  ];

  if (isMobile) {
    return (
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, height: 58, background: COLORS.sidebar,
        display: "flex", alignItems: "center", justifyContent: "space-around", zIndex: 40,
        boxShadow: "0 -4px 16px rgba(0,0,0,0.18)",
      }}>
        {items.map(n => {
          const isActive = n.key === active || (n.key === "hotel" && active === "hotel");
          return (
            <div key={n.key} onClick={() => onNav(n.key)} style={{
              color: isActive ? "#F3EFE6" : "#7A766E", cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            }}>
              <n.icon size={19} strokeWidth={isActive ? 2.4 : 1.8} />
              <span style={{ fontSize: 9.5, fontWeight: 600 }}>{n.label}</span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div style={{ width: 76, height: "100%", background: COLORS.sidebar, display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 0", gap: 28, flexShrink: 0, overflowY: "auto" }}>
      <div style={{ fontFamily: "'Fraunces', serif", color: "#F3EFE6", fontSize: 22, fontWeight: 700 }}>W</div>
      {items.map(n => {
        const isActive = n.key === active || (n.key === "hotel" && active === "hotel");
        return (
          <div key={n.key} onClick={() => onNav(n.key)} style={{ color: isActive ? "#F3EFE6" : "#7A766E", cursor: "pointer" }} title={n.label}>
            <n.icon size={19} strokeWidth={isActive ? 2.4 : 1.8} />
          </div>
        );
      })}
    </div>
  );
}

function OccupancyRing({ value }) {
  const r = 16, c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const color = value >= 75 ? COLORS.green : value >= 40 ? COLORS.amber : COLORS.red;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44">
      <circle cx="22" cy="22" r={r} fill="none" stroke={COLORS.border} strokeWidth="4" />
      <circle cx="22" cy="22" r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 22 22)" />
      <text x="22" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill={COLORS.ink}>{value}%</text>
    </svg>
  );
}

/* ---------- screen: group dashboard ---------- */
function GroupDashboard({ onOpenHotel, properties, onAddClick }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [statusOpen, setStatusOpen] = useState(false);
  const [hoverId, setHoverId] = useState(null);
  const [favorites, setFavorites] = useState(() => new Set());
  const [sortBy, setSortBy] = useState("Occupancy");
  const [sortOpen, setSortOpen] = useState(false);

  const toggleFavorite = (id) => setFavorites(f => {
    const next = new Set(f);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const topPerformerId = useMemo(() => {
    const active = properties.filter(p => p.status === "Active");
    if (!active.length) return null;
    return active.reduce((a, b) => (b.occ > a.occ ? b : a)).id;
  }, [properties]);

  const filtered = useMemo(() => {
    let list = properties.filter(p =>
      (status === "All" || p.status === status) && p.name.toLowerCase().includes(query.toLowerCase())
    );
    list = [...list].sort((a, b) => {
      if (sortBy === "Occupancy") return b.occ - a.occ;
      if (sortBy === "Price") return b.basePrice - a.basePrice;
      if (sortBy === "Name") return a.name.localeCompare(b.name);
      return 0;
    });
    list.sort((a, b) => (favorites.has(b.id) ? 1 : 0) - (favorites.has(a.id) ? 1 : 0));
    return list;
  }, [query, status, properties, sortBy, favorites]);

  const activeCount = properties.filter(p => p.status === "Active").length;
  const avgOcc = Math.round(properties.reduce((s, p) => s + p.occ, 0) / properties.length) || 0;
  const todayRevenue = properties.reduce((s, p) => s + Math.round(p.basePrice * (p.occ / 100)), 0);

  const gradients = [
    "linear-gradient(135deg, #2B5F50, #4F8F6E)",
    "linear-gradient(135deg, #7A4FC9, #B587E8)",
    "linear-gradient(135deg, #C9416B, #E88AA3)",
    "linear-gradient(135deg, #1E5FA8, #6FA8E0)",
    "linear-gradient(135deg, #D9762B, #F0B069)",
    "linear-gradient(135deg, #2B6B5C, #5FA88F)",
  ];

  return (
    <div>
      {/* hero */}
      <div style={{
        background: "linear-gradient(120deg, #213B33 0%, #1F6F54 55%, #2E8567 100%)",
        padding: "38px 40px 32px", color: "#FBF8F2", position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -60, right: -40, width: 220, height: 220, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
        <div style={{ position: "absolute", bottom: -80, right: 120, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: "#BFE3D3" }}>
              <Sparkles size={13} /> Group Dashboard
            </div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 32, fontWeight: 600, margin: "8px 0 6px" }}>
              Welcome back — here's your portfolio
            </h1>
            <div style={{ fontSize: 14, color: "#D7ECE3", maxWidth: 460 }}>
              {activeCount} active {activeCount === 1 ? "property" : "properties"} earning across direct and OTA channels today.
            </div>
          </div>
          <button onClick={onAddClick} style={{
            display: "flex", alignItems: "center", gap: 8, background: "#FBF8F2", color: "#1F6F54",
            border: "none", borderRadius: 8, padding: "12px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer",
            boxShadow: "0 6px 18px rgba(0,0,0,0.18)",
          }}>
            <Plus size={16} /> Add Property
          </button>
        </div>

        <div style={{ display: "flex", gap: 14, marginTop: 26, position: "relative" }}>
          {[
            { icon: Building2, label: "Active properties", value: activeCount },
            { icon: TrendingUp, label: "Avg. occupancy", value: `${avgOcc}%` },
            { icon: Sparkles, label: "Revenue today", value: `₹${todayRevenue.toLocaleString("en-IN")}` },
          ].map((k, i) => (
            <div key={i} style={{
              flex: 1, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.16)",
              borderRadius: 12, padding: "14px 18px", backdropFilter: "blur(4px)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#BFE3D3" }}>
                <k.icon size={15} />
                <span style={{ fontSize: 12.5, fontWeight: 600 }}>{k.label}</span>
              </div>
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 600, marginTop: 6 }}>{k.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* controls + grid */}
      <div style={{ padding: "28px 40px 40px" }}>
        <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 14px" }}>
            <Search size={16} color={COLORS.muteSoft} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search properties..."
              style={{ border: "none", outline: "none", background: "transparent", fontSize: 14, width: "100%", color: COLORS.ink }} />
          </div>
          <div style={{ position: "relative" }}>
            <button onClick={() => setStatusOpen(s => !s)} style={{ display: "flex", alignItems: "center", gap: 8, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 14px", fontSize: 14, color: COLORS.ink, cursor: "pointer", minWidth: 130, justifyContent: "space-between" }}>
              {status} <ChevronDown size={15} />
            </button>
            {statusOpen && (
              <div style={{ position: "absolute", top: "110%", left: 0, right: 0, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 8, overflow: "hidden", zIndex: 10 }}>
                {STATUS_OPTIONS.map(opt => (
                  <div key={opt} onClick={() => { setStatus(opt); setStatusOpen(false); }}
                    style={{ padding: "9px 14px", fontSize: 14, cursor: "pointer", color: COLORS.ink }}
                    onMouseEnter={e => e.currentTarget.style.background = COLORS.bg}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>{opt}</div>
                ))}
              </div>
            )}
          </div>
          <div style={{ position: "relative" }}>
            <button onClick={() => setSortOpen(s => !s)} style={{ display: "flex", alignItems: "center", gap: 8, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 14px", fontSize: 14, color: COLORS.ink, cursor: "pointer", minWidth: 150, justifyContent: "space-between" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}><ArrowUpDown size={14} /> {sortBy}</span> <ChevronDown size={15} />
            </button>
            {sortOpen && (
              <div style={{ position: "absolute", top: "110%", left: 0, right: 0, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 8, overflow: "hidden", zIndex: 10 }}>
                {["Occupancy", "Price", "Name"].map(opt => (
                  <div key={opt} onClick={() => { setSortBy(opt); setSortOpen(false); }}
                    style={{ padding: "9px 14px", fontSize: 14, cursor: "pointer", color: COLORS.ink }}
                    onMouseEnter={e => e.currentTarget.style.background = COLORS.bg}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>{opt}</div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ fontSize: 13, color: COLORS.mute, marginBottom: 16 }}>Showing {filtered.length} of {properties.length} properties</div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}>
          {filtered.map((p, i) => {
            const hovered = hoverId === p.id;
            return (
              <div key={p.id}
                onMouseEnter={() => setHoverId(p.id)}
                onMouseLeave={() => setHoverId(null)}
                style={{
                  background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 14,
                  overflow: "hidden", display: "flex", flexDirection: "column",
                  transform: hovered ? "translateY(-4px)" : "translateY(0)",
                  boxShadow: hovered ? "0 14px 28px rgba(43,42,40,0.14)" : "0 1px 2px rgba(43,42,40,0.04)",
                  transition: "transform 0.18s ease, box-shadow 0.18s ease",
                }}>
                <div style={{ height: 92, background: gradients[i % gradients.length], position: "relative", display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "12px 14px" }}>
                  <span style={{
                    fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase",
                    padding: "4px 9px", borderRadius: 20, background: "rgba(255,255,255,0.92)",
                    color: p.status === "Active" ? COLORS.green : COLORS.muteSoft,
                  }}>{p.status}</span>
                  {p.id === topPerformerId && (
                    <span style={{
                      position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)",
                      fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, color: "#3A2E0E",
                      background: "#F7D77E", borderRadius: 20, padding: "4px 10px",
                      display: "flex", alignItems: "center", gap: 4,
                    }}><TrendingUp size={11} /> Top performer</span>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(p.id); }}
                      style={{
                        width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,0.92)",
                        display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                      }}>
                      <Star size={15} fill={favorites.has(p.id) ? "#C98A2C" : "none"} color={favorites.has(p.id) ? "#C98A2C" : COLORS.muteSoft} />
                    </div>
                    <div style={{
                      width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.95)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <OccupancyRing value={p.occ} />
                    </div>
                  </div>
                </div>
                <div style={{ padding: "16px 16px 18px", display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                  <div>
                    <div style={{ fontFamily: "'Fraunces', serif", fontSize: 16.5, fontWeight: 600, color: COLORS.ink, lineHeight: 1.25 }}>{p.name}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12.5, color: COLORS.mute, marginTop: 5 }}>
                      <MapPin size={12} /> {p.loc}
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, color: COLORS.muteSoft, borderTop: `1px solid ${COLORS.border}`, paddingTop: 10 }}>
                    <span>{p.id}</span>
                    <span style={{ fontWeight: 700, color: COLORS.ink }}>₹{p.basePrice.toLocaleString("en-IN")}/night</span>
                  </div>
                  <button onClick={() => onOpenHotel(p)} style={{
                    marginTop: 4, background: hovered ? COLORS.green : COLORS.ink, color: "#FBF8F2", border: "none",
                    borderRadius: 8, padding: "10px 0", fontSize: 13, fontWeight: 600, cursor: "pointer",
                    transition: "background 0.18s ease",
                  }}>Open dashboard</button>
                </div>
              </div>
            );
          })}
        </div>
        {filtered.length === 0 && <div style={{ textAlign: "center", padding: 50, color: COLORS.muteSoft, fontSize: 14 }}>No properties match. Adjust search or filter.</div>}
      </div>
    </div>
  );
}

/* ---------- screen: hotel dashboard ---------- */
function HotelDashboard({ hotel, hotels, onBack, onCalendar, onReports, onSelectHotel }) {
  const [tab, setTab] = useState("Reservations");
  const [notifOpen, setNotifOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [reservations, setReservations] = useState(RESERVATIONS);
  const [bookingModal, setBookingModal] = useState(null); // null | { mode: "new" } | { mode: "edit", idx }
  const [expandedIdx, setExpandedIdx] = useState(null);
  const addOfflineBooking = (b) => setReservations(rs => [b, ...rs]);
  const saveEditedBooking = (idx, updated) => setReservations(rs => rs.map((r, i) => (i === idx ? { ...r, ...updated } : r)));
  const cancelBooking = (idx) => setReservations(rs => rs.map((r, i) => (i === idx ? { ...r, status: "Cancelled" } : r)));
  const offlineCount = reservations.filter(r => r.offline).length;
  const otaCount = reservations.length - offlineCount;
  const STATS = [
    { label: "Today's Occupancy", value: `${hotel.occ}%`, delta: "+12%", up: true },
    { label: "Today's Revenue", value: `₹${(hotel.basePrice * 2).toLocaleString("en-IN")}`, delta: "+6%", up: true },
    { label: "Offline vs OTA", value: `${offlineCount} / ${otaCount}`, delta: `${reservations.length} total`, up: true, isSplit: true },
    { label: "Pre-booking Window", value: "6 days", delta: "-2%", up: false },
  ];

  return (
    <div style={{ padding: "28px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 26 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: COLORS.mute, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
            <ArrowLeft size={15} /> All properties
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button style={{ display: "flex", alignItems: "center", gap: 7, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: "8px 14px", fontSize: 13, fontWeight: 600, color: COLORS.ink, cursor: "pointer" }}>
            <Wand2 size={14} /> Webstay AI
          </button>
          <div style={{ position: "relative" }}>
            <Bell size={18} color="#6B665C" style={{ cursor: "pointer" }} onClick={() => setNotifOpen(o => !o)} />
            {notifOpen && <NotificationsPanel />}
          </div>
          <Printer size={18} color="#6B665C" style={{ cursor: "pointer" }} />
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.green, color: "#FBF8F2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>M</div>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: COLORS.muteSoft, textTransform: "uppercase" }}>{hotel.id}</div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 4 }}>
          <div onClick={() => setSwitcherOpen(o => !o)} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 26, fontWeight: 600, color: COLORS.ink, margin: 0 }}>{hotel.name}</h1>
            <ChevronDown size={18} color={COLORS.muteSoft} style={{ transform: switcherOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
          </div>
          {switcherOpen && (
            <>
              <div style={{ position: "fixed", inset: 0, zIndex: 49 }} onClick={() => setSwitcherOpen(false)} />
              <div style={{ position: "absolute", top: "100%", left: 0, marginTop: 6, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", width: 280, maxHeight: 320, overflowY: "auto", zIndex: 50 }}>
                {hotels.map(h => (
                  <div
                    key={h.id}
                    onClick={() => { setSwitcherOpen(false); if (h.id !== hotel.id) onSelectHotel(h); }}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 14px", cursor: "pointer", background: h.id === hotel.id ? COLORS.greenSoft : "transparent" }}
                  >
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>{h.name}</div>
                      <div style={{ fontSize: 11.5, color: COLORS.muteSoft }}>{h.loc}</div>
                    </div>
                    {h.id === hotel.id && <Check size={14} color={COLORS.green} />}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div style={{ display: "flex", gap: 28 }}>
        <div style={{ flex: 2.4, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", gap: 14 }}>
            {STATS.map((s, i) => (
              <div key={i} style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "18px 20px", flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: s.isSplit ? COLORS.muteSoft : (s.up ? COLORS.green : COLORS.red) }}>
                  {!s.isSplit && (s.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />)} {s.delta}
                  {!s.isSplit && <span style={{ color: COLORS.muteSoft, fontWeight: 400, marginLeft: 4 }}>since yesterday</span>}
                </div>
                <div style={{ fontFamily: "'Fraunces', serif", fontSize: 26, fontWeight: 600, color: COLORS.ink, margin: "8px 0 2px" }}>{s.value}</div>
                <div style={{ fontSize: 13, color: COLORS.mute }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${COLORS.border}` }}>
              <div style={{ display: "flex" }}>
                {["Reservations", "Performance"].map(t => (
                  <div key={t} onClick={() => setTab(t)} style={{ padding: "14px 22px", fontSize: 14, fontWeight: 600, cursor: "pointer", color: tab === t ? COLORS.ink : COLORS.muteSoft, borderBottom: tab === t ? `2px solid ${COLORS.green}` : "2px solid transparent" }}>{t}</div>
                ))}
              </div>
              {tab === "Reservations" && (
                <button onClick={() => setBookingModal({ mode: "new" })} style={{ marginRight: 16, display: "flex", alignItems: "center", gap: 6, background: COLORS.ink, color: "#FBF8F2", border: "none", borderRadius: 7, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                  <Plus size={14} /> New offline booking
                </button>
              )}
            </div>
            <div style={{ padding: 20 }}>
              {tab === "Reservations" ? (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                  <thead>
                    <tr style={{ textAlign: "left", color: COLORS.muteSoft, fontSize: 11.5, textTransform: "uppercase", letterSpacing: 0.5 }}>
                      <th style={{ paddingBottom: 10 }}>Guest</th><th>Check-in</th><th>Check-out</th><th>Room</th><th>Source</th><th>Status</th><th style={{ textAlign: "right" }}>Amount</th><th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r, i) => (
                      <Fragment key={i}>
                        <tr onClick={() => setExpandedIdx(x => (x === i ? null : i))} style={{ borderTop: "1px solid #EFEAE0", cursor: "pointer", opacity: r.status === "Cancelled" ? 0.55 : 1 }}>
                          <td style={{ padding: "11px 0", fontWeight: 600, color: COLORS.ink }}>{r.guest}</td>
                          <td>{r.checkin}</td><td>{r.checkout}</td>
                          <td style={{ color: "#6B665C" }}>{r.room}</td>
                          <td>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                              <span style={{ width: 7, height: 7, borderRadius: "50%", background: CHANNELS[r.source] || COLORS.muteSoft }} />
                              {r.source}
                            </span>
                          </td>
                          <td><span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: r.status === "Confirmed" ? COLORS.greenSoft : r.status === "Cancelled" ? "#EFEAE0" : COLORS.amberSoft, color: r.status === "Confirmed" ? COLORS.green : r.status === "Cancelled" ? COLORS.muteSoft : COLORS.amber }}>{r.status}</span></td>
                          <td style={{ textAlign: "right", fontWeight: 600 }}>{r.amount}</td>
                          <td style={{ textAlign: "right" }} onClick={e => e.stopPropagation()}>
                            <button onClick={() => setBookingModal({ mode: "edit", idx: i })} style={{ background: "transparent", border: "none", color: COLORS.mute, fontSize: 12, fontWeight: 600, cursor: "pointer", marginRight: 10 }}>Edit</button>
                            {r.status !== "Cancelled" && (
                              <button onClick={() => cancelBooking(i)} style={{ background: "transparent", border: "none", color: COLORS.red, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
                            )}
                          </td>
                        </tr>
                        {expandedIdx === i && (
                          <tr style={{ background: "#FAF7F1" }}>
                            <td colSpan={8} style={{ padding: "12px 0 16px", fontSize: 12.5, color: COLORS.mute }}>
                              <div style={{ display: "flex", gap: 28 }}>
                                <div><span style={{ fontWeight: 600, color: COLORS.ink }}>Phone:</span> {r.phone || "—"}</div>
                                <div><span style={{ fontWeight: 600, color: COLORS.ink }}>Notes:</span> {r.notes || "No additional notes"}</div>
                                <div><span style={{ fontWeight: 600, color: COLORS.ink }}>Booking type:</span> {r.offline ? "Offline (phone/walk-in)" : "Online channel"}</div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ color: COLORS.mute, fontSize: 14 }}>7-day occupancy trend, ADR, and RevPAR charts render here once analytics module connects.</div>
              )}
            </div>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 18 }}>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Availability Today</div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 6 }}><span style={{ color: "#6B665C" }}>Entire Villa</span><span style={{ fontWeight: 600 }}>1</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 6 }}><span style={{ color: "#6B665C" }}>Base price</span><span style={{ fontWeight: 600 }}>₹{hotel.basePrice.toLocaleString("en-IN")}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5 }}><span style={{ color: "#6B665C" }}>Total available</span><span style={{ fontWeight: 600 }}>1</span></div>
            <button onClick={onCalendar} style={{ marginTop: 14, width: "100%", background: COLORS.ink, color: "#FBF8F2", border: "none", borderRadius: 7, padding: "9px 0", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>View calendar & rates</button>
            <button onClick={onReports} style={{ marginTop: 8, width: "100%", background: "transparent", color: COLORS.ink, border: `1px solid ${COLORS.border}`, borderRadius: 7, padding: "9px 0", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>View reports</button>
          </div>

          <div style={{ background: COLORS.green, borderRadius: 10, padding: 18, color: "#FBF8F2" }}>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Boost direct bookings</div>
            <div style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.9, marginBottom: 14 }}>Your direct rate is above OTA average. Enable a 7% loyalty discount to win more bookings straight from guests.</div>
            <button style={{ background: "#FBF8F2", color: COLORS.green, border: "none", borderRadius: 7, padding: "9px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Enable Discount</button>
          </div>
        </div>
      </div>
      {bookingModal?.mode === "new" && (
        <OfflineBookingModal hotel={hotel} onClose={() => setBookingModal(null)} onSubmit={addOfflineBooking} />
      )}
      {bookingModal?.mode === "edit" && (
        <OfflineBookingModal hotel={hotel} editing={reservations[bookingModal.idx]} onClose={() => setBookingModal(null)} onSubmit={(updated) => saveEditedBooking(bookingModal.idx, updated)} />
      )}
    </div>
  );
}
function CalendarScreen({ hotel, hotels, ratesByHotel, onBack, onRateChange, onSelectHotel }) {
  const occByDay = [58, 33, 75, 75, 83, 8, 58];
  const [editingCell, setEditingCell] = useState(null); // { hotelId, idx } | null
  const [draft, setDraft] = useState("");
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const startEdit = (hotelId, idx, price) => { setEditingCell({ hotelId, idx }); setDraft(String(price)); };
  const commitEdit = () => {
    const v = parseInt(draft, 10);
    if (!isNaN(v) && v > 0 && editingCell) onRateChange(editingCell.hotelId, editingCell.idx, v);
    setEditingCell(null);
  };

  const rowsHotels = hotel ? [hotel] : hotels;

  return (
    <div style={{ padding: "28px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: COLORS.mute, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
            <ArrowLeft size={15} /> {hotel ? "" : "All properties"}
          </button>
          {hotel && (
            <div style={{ position: "relative" }}>
              <div onClick={() => setSwitcherOpen(o => !o)} style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", color: COLORS.mute, fontSize: 13, fontWeight: 600 }}>
                {hotel.name} <ChevronDown size={14} style={{ transform: switcherOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
              </div>
              {switcherOpen && (
                <>
                  <div style={{ position: "fixed", inset: 0, zIndex: 49 }} onClick={() => setSwitcherOpen(false)} />
                  <div style={{ position: "absolute", top: "100%", left: 0, marginTop: 6, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", width: 280, maxHeight: 320, overflowY: "auto", zIndex: 50 }}>
                    <div onClick={() => { setSwitcherOpen(false); onBack(); }} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", cursor: "pointer", borderBottom: `1px solid ${COLORS.border}`, color: COLORS.mute, fontSize: 13, fontWeight: 600 }}>
                      <LayoutGrid size={14} /> All properties
                    </div>
                    {hotels.map(h => (
                      <div
                        key={h.id}
                        onClick={() => { setSwitcherOpen(false); if (h.id !== hotel.id) onSelectHotel(h); }}
                        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 14px", cursor: "pointer", background: h.id === hotel.id ? COLORS.greenSoft : "transparent" }}
                      >
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>{h.name}</div>
                          <div style={{ fontSize: 11.5, color: COLORS.muteSoft }}>{h.loc}</div>
                        </div>
                        {h.id === hotel.id && <Check size={14} color={COLORS.green} />}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <ChevronLeft size={16} color={COLORS.mute} style={{ cursor: "pointer" }} />
          <span style={{ fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>29 Jun – 05 Jul 2026</span>
          <ChevronRight size={16} color={COLORS.mute} style={{ cursor: "pointer" }} />
        </div>
      </div>

      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 600, color: COLORS.ink, margin: "0 0 6px" }}>Calendar & Rates</h1>
      {!hotel && <div style={{ fontSize: 13, color: COLORS.mute, marginBottom: 18 }}>No property selected — showing rates and availability across all {hotels.length} properties.</div>}
      {hotel && <div style={{ marginBottom: 18 }} />}

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "180px repeat(7, 1fr)", borderBottom: `1px solid ${COLORS.border}` }}>
          <div style={{ padding: "14px 16px", fontSize: 12, fontWeight: 700, color: COLORS.muteSoft, textTransform: "uppercase" }}>Occupancy</div>
          {DAYS.map((d, i) => {
            const v = occByDay[i];
            const bg = v >= 75 ? COLORS.greenSoft : v >= 40 ? COLORS.amberSoft : "#FBE7E1";
            const color = v >= 75 ? COLORS.green : v >= 40 ? COLORS.amber : COLORS.red;
            return (
              <div key={d} style={{ padding: "10px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 11.5, color: COLORS.mute, marginBottom: 4 }}>{d}</div>
                <div style={{ display: "inline-block", background: bg, color, fontSize: 12, fontWeight: 700, borderRadius: 6, padding: "3px 8px" }}>{v}%</div>
              </div>
            );
          })}
        </div>

        {rowsHotels.map(h => {
          const row = ratesByHotel[h.id] || [];
          return (
            <div key={h.id} style={{ display: "grid", gridTemplateColumns: "180px repeat(7, 1fr)", alignItems: "center", borderTop: hotel ? "none" : `1px solid ${COLORS.border}` }}>
              <div
                onClick={() => !hotel && onSelectHotel(h)}
                style={{ padding: "16px", fontSize: 13.5, fontWeight: 600, color: COLORS.ink, cursor: hotel ? "default" : "pointer" }}
                title={hotel ? undefined : "Open this property"}
              >
                {h.name}
              </div>
              {row.map((c, i) => {
                const isEditing = editingCell && editingCell.hotelId === h.id && editingCell.idx === i;
                return (
                  <div key={i} onClick={() => !isEditing && startEdit(h.id, i, c.price)} style={{ padding: "12px 8px", textAlign: "center", borderLeft: `1px solid ${COLORS.border}`, cursor: "pointer" }}>
                    {isEditing ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "center" }}>
                        <span style={{ fontSize: 12, color: COLORS.mute }}>₹</span>
                        <input
                          autoFocus
                          value={draft}
                          onChange={e => setDraft(e.target.value.replace(/[^0-9]/g, ""))}
                          onKeyDown={e => { if (e.key === "Enter") commitEdit(); if (e.key === "Escape") setEditingCell(null); }}
                          onBlur={commitEdit}
                          style={{ width: 56, fontSize: 13, fontWeight: 700, border: `1px solid ${COLORS.green}`, borderRadius: 4, padding: "2px 4px", textAlign: "center" }}
                        />
                        <Check size={13} color={COLORS.green} onClick={commitEdit} />
                      </div>
                    ) : (
                      <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.ink }}>₹{c.price.toLocaleString("en-IN")}</div>
                    )}
                    <div style={{ fontSize: 11.5, color: c.avail ? COLORS.mute : COLORS.red, marginTop: 2 }}>{c.avail}/1</div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 16, fontSize: 12.5, color: COLORS.mute }}>
        Click any rate to edit it directly. Press Enter to save, Esc to cancel.{!hotel && " Click a property name to view its calendar."}
      </div>
    </div>
  );
}

/* ---------- screen: settings / property config ---------- */
function SettingsScreen({ hotel, onBack, onSave }) {
  const [form, setForm] = useState({ name: hotel.name, loc: hotel.loc, basePrice: hotel.basePrice, status: hotel.status, checkin: "2:00 PM", checkout: "11:00 AM", cancelPolicy: "Free cancellation up to 48 hours before check-in" });
  const [saved, setSaved] = useState(false);

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setSaved(false); };
  const save = () => { onSave(form); setSaved(true); };

  const Field = ({ label, children }) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: COLORS.mute, marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  );
  const inputStyle = { width: "100%", border: `1px solid ${COLORS.border}`, borderRadius: 7, padding: "9px 12px", fontSize: 14, color: COLORS.ink, background: COLORS.panel, fontFamily: "'Inter', sans-serif", boxSizing: "border-box" };

  return (
    <div style={{ padding: "28px 40px", maxWidth: 640 }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: COLORS.mute, cursor: "pointer", fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
        <ArrowLeft size={15} /> {hotel.name}
      </button>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 600, color: COLORS.ink, margin: "0 0 20px" }}>Property Configuration</h1>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 24 }}>
        <Field label="Property name">
          <input style={inputStyle} value={form.name} onChange={e => set("name", e.target.value)} />
        </Field>
        <Field label="Location">
          <input style={inputStyle} value={form.loc} onChange={e => set("loc", e.target.value)} />
        </Field>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <Field label="Base price (₹/night)">
              <input style={inputStyle} type="number" value={form.basePrice} onChange={e => set("basePrice", parseInt(e.target.value) || 0)} />
            </Field>
          </div>
          <div style={{ flex: 1 }}>
            <Field label="Status">
              <select style={inputStyle} value={form.status} onChange={e => set("status", e.target.value)}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </Field>
          </div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <Field label="Check-in time">
              <input style={inputStyle} value={form.checkin} onChange={e => set("checkin", e.target.value)} />
            </Field>
          </div>
          <div style={{ flex: 1 }}>
            <Field label="Check-out time">
              <input style={inputStyle} value={form.checkout} onChange={e => set("checkout", e.target.value)} />
            </Field>
          </div>
        </div>
        <Field label="Cancellation policy">
          <textarea style={{ ...inputStyle, minHeight: 64, resize: "vertical" }} value={form.cancelPolicy} onChange={e => set("cancelPolicy", e.target.value)} />
        </Field>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
          <button onClick={save} style={{ background: COLORS.green, color: "#FBF8F2", border: "none", borderRadius: 7, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Save changes</button>
          {saved && <span style={{ fontSize: 13, color: COLORS.green, fontWeight: 600, display: "flex", alignItems: "center", gap: 5 }}><Check size={14} /> Saved</span>}
        </div>
      </div>
    </div>
  );
}

/* ---------- screen: reports / analytics ---------- */
function ReportsScreen({ hotel, hotels, onBack, onSelectHotel }) {
  const pieColors = CHANNEL_MIX.map(c => CHANNELS[c.name]);
  return (
    <div style={{ padding: "28px 40px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: COLORS.mute, cursor: "pointer", fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
        <ArrowLeft size={15} /> {hotel ? hotel.name : "All properties"}
      </button>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 600, color: COLORS.ink, margin: "0 0 6px" }}>Reports & Analytics</h1>
      {!hotel && <div style={{ fontSize: 13, color: COLORS.mute, marginBottom: 20 }}>No property selected — showing combined performance across all {hotels.length} properties.</div>}
      {hotel && <div style={{ marginBottom: 20 }} />}

      {!hotel && (
        <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 20 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
            <thead>
              <tr style={{ textAlign: "left", color: COLORS.muteSoft, fontSize: 11.5, textTransform: "uppercase", letterSpacing: 0.5 }}>
                <th style={{ padding: "12px 16px" }}>Property</th><th>Status</th><th>Occupancy</th><th style={{ textAlign: "right", paddingRight: 16 }}>Est. revenue/night</th>
              </tr>
            </thead>
            <tbody>
              {hotels.map(h => (
                <tr key={h.id} onClick={() => onSelectHotel(h)} style={{ borderTop: `1px solid ${COLORS.border}`, cursor: "pointer" }}>
                  <td style={{ padding: "12px 16px", fontWeight: 600, color: COLORS.ink }}>{h.name}<div style={{ fontWeight: 400, color: COLORS.muteSoft, fontSize: 12 }}>{h.loc}</div></td>
                  <td><span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: h.status === "Active" ? COLORS.greenSoft : "#EFEAE0", color: h.status === "Active" ? COLORS.green : COLORS.muteSoft }}>{h.status}</span></td>
                  <td style={{ fontWeight: 600 }}>{h.occ}%</td>
                  <td style={{ textAlign: "right", paddingRight: 16, fontWeight: 600 }}>₹{Math.round(h.basePrice * (h.occ / 100)).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
        <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 20 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Occupancy — last 7 days</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={OCC_TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: COLORS.mute }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: COLORS.mute }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 12.5 }} />
              <Line type="monotone" dataKey="occ" stroke={COLORS.green} strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 20 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Revenue — last 7 days</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={REVENUE_TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: COLORS.mute }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: COLORS.mute }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 12.5 }} formatter={v => `₹${v.toLocaleString("en-IN")}`} />
              <Bar dataKey="revenue" fill={COLORS.amber} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: "flex", gap: 20 }}>
        <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 20 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Bookings by channel</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={CHANNEL_MIX} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                {CHANNEL_MIX.map((c, i) => <Cell key={i} fill={pieColors[i]} />)}
              </Pie>
              <Tooltip formatter={v => `${v}%`} contentStyle={{ borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 12.5 }} />
              <Legend wrapperStyle={{ fontSize: 12.5 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={{ flex: 1, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 20 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Channel performance</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {CHANNEL_MIX.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 13.5 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 9, height: 9, borderRadius: "50%", background: pieColors[i] }} />
                  {c.name}
                </span>
                <span style={{ fontWeight: 600, color: COLORS.ink }}>{c.value}% of bookings</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


/* ---------- screen: guests / CRM ---------- */
function GuestsScreen({ onBack }) {
  const [query, setQuery] = useState("");
  const filtered = GUESTS.filter(g => g.name.toLowerCase().includes(query.toLowerCase()));
  const tagColor = { Repeat: COLORS.amber, New: COLORS.green, VIP: "#7A4FC9" };
  const tagBg = { Repeat: COLORS.amberSoft, New: COLORS.greenSoft, VIP: "#F1ECFA" };

  return (
    <div style={{ padding: "28px 40px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: COLORS.mute, cursor: "pointer", fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
        <ArrowLeft size={15} /> Dashboard
      </button>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 600, color: COLORS.ink, margin: "0 0 18px" }}>Guests</h1>

      <div style={{ display: "flex", alignItems: "center", gap: 8, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 14px", marginBottom: 18, maxWidth: 340 }}>
        <Search size={16} color={COLORS.muteSoft} />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search guests..."
          style={{ border: "none", outline: "none", background: "transparent", fontSize: 14, width: "100%", color: COLORS.ink }} />
      </div>

      <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 4 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <thead>
            <tr style={{ textAlign: "left", color: COLORS.muteSoft, fontSize: 11.5, textTransform: "uppercase", letterSpacing: 0.5 }}>
              <th style={{ padding: "14px 16px" }}>Guest</th><th>Contact</th><th>Stays</th><th>Last stay</th><th>Total spend</th><th>Tag</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((g, i) => (
              <tr key={i} style={{ borderTop: "1px solid #EFEAE0" }}>
                <td style={{ padding: "12px 16px", fontWeight: 600, color: COLORS.ink }}>{g.name}</td>
                <td style={{ color: "#6B665C" }}>
                  <div>{g.phone}</div>
                  <div style={{ fontSize: 12, color: COLORS.muteSoft }}>{g.email}</div>
                </td>
                <td>{g.stays}</td>
                <td>{g.lastStay}</td>
                <td style={{ fontWeight: 600 }}>₹{g.spend.toLocaleString("en-IN")}</td>
                <td>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: tagBg[g.tag], color: tagColor[g.tag] }}>{g.tag}</span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 30, color: COLORS.muteSoft }}>No guests match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- add property modal ---------- */
/* ---------- modal: offline / phone booking ---------- */
function OfflineBookingModal({ hotel, onClose, onSubmit, editing }) {
  const initial = editing || { guest: "", phone: "", checkin: "", checkout: "", room: "Entire Villa", amount: "", source: "Phone", status: "Confirmed", notes: "" };
  const [form, setForm] = useState({
    guest: initial.guest || "", phone: initial.phone || "", checkin: initial.checkin || "", checkout: initial.checkout || "",
    room: initial.room || "Entire Villa", amount: (initial.amount || "").toString().replace(/[^\d]/g, ""), source: initial.source || "Phone",
    status: initial.status || "Confirmed", notes: initial.notes || "",
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const valid = form.guest.trim() && form.checkin.trim() && form.checkout.trim() && form.amount;
  const submit = () => {
    if (!valid) return;
    onSubmit({
      guest: form.guest.trim(),
      checkin: form.checkin.trim(),
      checkout: form.checkout.trim(),
      room: form.room,
      status: form.status,
      amount: `₹${parseInt(form.amount, 10).toLocaleString("en-IN")}`,
      source: form.source,
      phone: form.phone.trim(),
      notes: form.notes.trim(),
      offline: true,
    });
    onClose();
  };
  const inputStyle = { width: "100%", border: `1px solid ${COLORS.border}`, borderRadius: 7, padding: "9px 12px", fontSize: 14, color: COLORS.ink, background: COLORS.panel, fontFamily: "'Inter', sans-serif", boxSizing: "border-box" };
  const labelStyle = { fontSize: 12.5, fontWeight: 600, color: COLORS.mute, marginBottom: 6 };
  const row = { display: "flex", gap: 12 };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(43,42,40,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60 }} onClick={onClose}>
      <div style={{ background: COLORS.panel, borderRadius: 12, padding: 26, width: 420, maxHeight: "88vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 600, color: COLORS.ink }}>{editing ? "Edit booking" : "New offline booking"}</div>
          <X size={18} color={COLORS.mute} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: COLORS.muteSoft, marginBottom: 18 }}>{hotel.name} · for bookings taken by phone, walk-in, or other offline channels</div>

        <div style={{ marginBottom: 14 }}>
          <div style={labelStyle}>Guest name</div>
          <input style={inputStyle} value={form.guest} onChange={e => set("guest", e.target.value)} placeholder="e.g. Ananya Rao" />
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={labelStyle}>Guest phone (optional)</div>
          <input style={inputStyle} value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="e.g. +91 98765 43210" />
        </div>

        <div style={{ ...row, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <div style={labelStyle}>Check-in</div>
            <input style={inputStyle} value={form.checkin} onChange={e => set("checkin", e.target.value)} placeholder="e.g. 12 Jul" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={labelStyle}>Check-out</div>
            <input style={inputStyle} value={form.checkout} onChange={e => set("checkout", e.target.value)} placeholder="e.g. 14 Jul" />
          </div>
        </div>

        <div style={{ ...row, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <div style={labelStyle}>Amount (₹)</div>
            <input style={inputStyle} type="number" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="e.g. 15998" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={labelStyle}>Status</div>
            <select style={inputStyle} value={form.status} onChange={e => set("status", e.target.value)}>
              <option>Confirmed</option>
              <option>Pending</option>
              <option>Cancelled</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={labelStyle}>Booking source</div>
          <select style={inputStyle} value={form.source} onChange={e => set("source", e.target.value)}>
            <option value="Phone">Phone call</option>
            <option value="Direct">Walk-in / Direct</option>
          </select>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={labelStyle}>Notes (optional)</div>
          <input style={inputStyle} value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="e.g. requested early check-in" />
        </div>

        <button onClick={submit} disabled={!valid} style={{ width: "100%", background: valid ? COLORS.green : COLORS.border, color: "#FBF8F2", border: "none", borderRadius: 7, padding: "10px 0", fontSize: 14, fontWeight: 600, cursor: valid ? "pointer" : "not-allowed" }}>{editing ? "Save changes" : "Add booking"}</button>
      </div>
    </div>
  );
}

/* ---------- modal: add property ---------- */
function AddPropertyModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: "", loc: "", basePrice: "" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const submit = () => {
    if (!form.name.trim() || !form.loc.trim() || !form.basePrice) return;
    onAdd({
      id: `WS-${1000 + Math.floor(Math.random() * 8999)}`,
      name: form.name, loc: form.loc, status: "Active", occ: 0,
      basePrice: parseInt(form.basePrice, 10) || 5000,
    });
    onClose();
  };
  const inputStyle = { width: "100%", border: `1px solid ${COLORS.border}`, borderRadius: 7, padding: "9px 12px", fontSize: 14, color: COLORS.ink, background: COLORS.panel, fontFamily: "'Inter', sans-serif", boxSizing: "border-box" };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(43,42,40,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60 }} onClick={onClose}>
      <div style={{ background: COLORS.panel, borderRadius: 12, padding: 26, width: 380 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 600, color: COLORS.ink }}>Add Property</div>
          <X size={18} color={COLORS.mute} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: COLORS.mute, marginBottom: 6 }}>Property name</div>
          <input style={inputStyle} value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Lakeview 3BHK Cottage" />
        </div>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: COLORS.mute, marginBottom: 6 }}>Location</div>
          <input style={inputStyle} value={form.loc} onChange={e => set("loc", e.target.value)} placeholder="e.g. Lonavala, Maharashtra" />
        </div>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: COLORS.mute, marginBottom: 6 }}>Base price (₹/night)</div>
          <input style={inputStyle} type="number" value={form.basePrice} onChange={e => set("basePrice", e.target.value)} placeholder="e.g. 6999" />
        </div>
        <button onClick={submit} style={{ width: "100%", background: COLORS.green, color: "#FBF8F2", border: "none", borderRadius: 7, padding: "10px 0", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Create property</button>
      </div>
    </div>
  );
}

/* ---------- notifications dropdown ---------- */
function NotificationsPanel() {
  return (
    <div style={{ position: "absolute", top: 44, right: 0, width: 300, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, boxShadow: "0 12px 28px rgba(43,42,40,0.15)", zIndex: 40 }}>
      <div style={{ padding: "12px 16px", borderBottom: `1px solid ${COLORS.border}`, fontFamily: "'Fraunces', serif", fontSize: 15, fontWeight: 600, color: COLORS.ink }}>Notifications</div>
      <div style={{ maxHeight: 280, overflowY: "auto" }}>
        {NOTIFICATIONS.map((n, i) => (
          <div key={i} style={{ padding: "12px 16px", borderTop: i ? "1px solid #EFEAE0" : "none" }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>{n.title}</div>
            <div style={{ fontSize: 12.5, color: COLORS.mute, margin: "3px 0" }}>{n.detail}</div>
            <div style={{ fontSize: 11, color: COLORS.muteSoft }}>{n.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function botReply(userText, hotel) {
  const t = userText.toLowerCase();
  if (t.includes("occupancy")) return `${hotel.name} is running at ${hotel.occ}% occupancy today.`;
  if (t.includes("price") || t.includes("rate")) return `Base price for ${hotel.name} is ₹${hotel.basePrice.toLocaleString("en-IN")}/night. Open Calendar & Rates to edit any date.`;
  if (t.includes("booking") || t.includes("reservation")) return "You have 5 upcoming reservations across Direct, Booking.com, Airbnb, MakeMyTrip, and Agoda. Check the Reservations tab for details.";
  if (t.includes("channel") || t.includes("ota") || t.includes("source")) return "Direct leads at 38% of bookings, followed by Booking.com at 27%. Full breakdown is in Reports.";
  if (t.includes("report") || t.includes("analytic")) return "Reports has your 7-day occupancy trend, revenue trend, and channel mix charts. Want me to open it?";
  if (t.includes("cancel")) return "Cancellation policy is set in Settings → Property Configuration. Want me to open it?";
  if (t.includes("discount") || t.includes("direct")) return "Enabling the 7% direct-booking discount usually lifts conversions from your own site by 15-20%.";
  if (t.includes("hi") || t.includes("hello")) return "Hey! I'm Webstay AI. Ask me about occupancy, rates, or bookings for this property.";
  return "Got it — noted. I can help with occupancy, rates, reservations, or cancellation policy. What would you like to check?";
}

function ChatBot({ hotel, isMobile }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi, I'm Webstay AI. Ask me anything about this property's performance." },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    const userMsg = { from: "user", text };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setTimeout(() => {
      setMessages(m => [...m, { from: "bot", text: botReply(text, hotel) }]);
    }, 500);
  };

  return (
    <>
      {open && (
        <div style={{ position: "fixed", bottom: isMobile ? 138 : 84, right: isMobile ? 16 : 28, left: isMobile ? 16 : "auto", width: isMobile ? "auto" : 320, height: 420, background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 14, boxShadow: "0 12px 32px rgba(43,42,40,0.18)", display: "flex", flexDirection: "column", zIndex: 50 }}>
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Wand2 size={16} color={COLORS.green} />
              <span style={{ fontFamily: "'Fraunces', serif", fontSize: 15, fontWeight: 600, color: COLORS.ink }}>Webstay AI</span>
            </div>
            <X size={16} color={COLORS.mute} style={{ cursor: "pointer" }} onClick={() => setOpen(false)} />
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.from === "bot" ? "flex-start" : "flex-end",
                background: m.from === "bot" ? COLORS.bg : COLORS.green,
                color: m.from === "bot" ? COLORS.ink : "#FBF8F2",
                padding: "9px 12px", borderRadius: 12, fontSize: 13.5, maxWidth: "85%", lineHeight: 1.4,
              }}>{m.text}</div>
            ))}
            <div ref={endRef} />
          </div>
          <div style={{ padding: 12, borderTop: `1px solid ${COLORS.border}`, display: "flex", gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") send(); }}
              placeholder="Ask Webstay AI..."
              style={{ flex: 1, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "8px 10px", fontSize: 13.5, outline: "none" }}
            />
            <button onClick={send} style={{ background: COLORS.green, border: "none", borderRadius: 8, width: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Send size={14} color="#FBF8F2" />
            </button>
          </div>
        </div>
      )}
      <button onClick={() => setOpen(o => !o)} style={{
        position: "fixed", bottom: isMobile ? 72 : 28, right: 28, width: 52, height: 52, borderRadius: "50%",
        background: COLORS.green, border: "none", display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 8px 20px rgba(31,111,84,0.35)", cursor: "pointer", zIndex: 50,
      }}>
        {open ? <X size={20} color="#FBF8F2" /> : <MessageCircle size={20} color="#FBF8F2" />}
      </button>
    </>
  );
}

/* ---------- root app ---------- */
/* ---------- login / splash screen ---------- */
function LoginScreen({ onEnter }) {
  const [loading, setLoading] = useState(false);
  const enter = () => { setLoading(true); setTimeout(onEnter, 600); };

  return (
    <div style={{
      minHeight: 640, display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #1B3329 0%, #1F6F54 55%, #2E8567 100%)",
      fontFamily: "'Inter', sans-serif", position: "relative", overflow: "hidden",
    }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');`}</style>
      <div style={{ position: "absolute", top: -80, left: -60, width: 280, height: 280, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
      <div style={{ position: "absolute", bottom: -100, right: -60, width: 320, height: 320, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />

      <div style={{
        position: "relative", width: 380, background: "#FFFDF8", borderRadius: 16,
        padding: "36px 32px", boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <div style={{ width: 38, height: 38, borderRadius: 9, background: "#1F6F54", color: "#FBF8F2", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 700 }}>W</div>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 21, fontWeight: 600, color: "#2B2A28" }}>Webstay</div>
        </div>

        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 600, color: "#2B2A28", margin: "0 0 6px" }}>Welcome back</h1>
        <div style={{ fontSize: 13.5, color: "#8A8478", marginBottom: 24 }}>Sign in to manage your properties, rates, and guests.</div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "#8A8478", marginBottom: 6 }}>Email</div>
          <input defaultValue="demo@webstay.app" style={{ width: "100%", border: "1px solid #E7E2D6", borderRadius: 7, padding: "10px 12px", fontSize: 14, boxSizing: "border-box", fontFamily: "'Inter', sans-serif" }} />
        </div>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "#8A8478", marginBottom: 6 }}>Password</div>
          <input type="password" defaultValue="••••••••" style={{ width: "100%", border: "1px solid #E7E2D6", borderRadius: 7, padding: "10px 12px", fontSize: 14, boxSizing: "border-box", fontFamily: "'Inter', sans-serif" }} />
        </div>

        <button onClick={enter} disabled={loading} style={{
          width: "100%", background: "#1F6F54", color: "#FBF8F2", border: "none", borderRadius: 8,
          padding: "12px 0", fontSize: 14, fontWeight: 700, cursor: loading ? "default" : "pointer",
          opacity: loading ? 0.75 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          {loading ? "Signing in..." : "Enter demo dashboard"}
        </button>

        <div style={{ marginTop: 16, fontSize: 11.5, color: "#A0998A", textAlign: "center" }}>
          This is a sample demo — all data shown is fictional.
        </div>
      </div>
    </div>
  );
}

/* ---------- root app ---------- */
export default function WebstayApp() {
  const isMobile = useIsMobile();
  const [loggedIn, setLoggedIn] = useState(false);
  const [screen, setScreen] = useState("group"); // group | hotel | calendar | settings | reports | guests
  const [hotels, setHotels] = useState(PROPERTIES);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [ratesByHotel, setRatesByHotel] = useState(() => {
    const m = {};
    PROPERTIES.forEach(p => { m[p.id] = genCalendarRow(p.basePrice); });
    return m;
  });
  const [showAddModal, setShowAddModal] = useState(false);

  const openHotel = (p) => {
    setSelectedHotel(p);
    setRatesByHotel(m => (m[p.id] ? m : { ...m, [p.id]: genCalendarRow(p.basePrice) }));
    setScreen("hotel");
  };

  const switchHotel = (p) => {
    setSelectedHotel(p);
    setRatesByHotel(m => (m[p.id] ? m : { ...m, [p.id]: genCalendarRow(p.basePrice) }));
  };

  const navHandler = (key) => {
    if (key === "group") setScreen("group");
    else if (key === "calendar") setScreen("calendar");
    else if (key === "hotel") { if (!selectedHotel) openHotel(hotels[0]); else setScreen("hotel"); }
    else if (key === "reports") setScreen("reports");
    else if (key === "guests") setScreen("guests");
    else if (key === "settings") { if (!selectedHotel) openHotel(hotels[0]); setScreen("settings"); }
  };

  const handleRateChange = (hotelId, idx, price) => {
    setRatesByHotel(m => ({ ...m, [hotelId]: m[hotelId].map((c, i) => i === idx ? { ...c, price } : c) }));
  };

  const handleSettingsSave = (form) => {
    setSelectedHotel(h => ({ ...h, name: form.name, loc: form.loc, basePrice: form.basePrice, status: form.status }));
    setHotels(hs => hs.map(h => h.id === selectedHotel.id ? { ...h, name: form.name, loc: form.loc, basePrice: form.basePrice, status: form.status } : h));
  };

  const handleAddProperty = (newProp) => {
    setHotels(hs => [newProp, ...hs]);
  };

  const resetDemo = () => {
    setHotels(PROPERTIES);
    setSelectedHotel(null);
    const m = {};
    PROPERTIES.forEach(p => { m[p.id] = genCalendarRow(p.basePrice); });
    setRatesByHotel(m);
    setScreen("group");
  };

  if (!loggedIn) return <LoginScreen onEnter={() => setLoggedIn(true)} />;

  return (
    <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", height: "100vh", background: COLORS.bg, fontFamily: "'Inter', sans-serif", position: "relative", overflow: "hidden" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');`}</style>
      <Sidebar active={screen} onNav={navHandler} isMobile={isMobile} />
      <div style={{ flex: 1, overflowY: "auto", height: "100%", paddingBottom: isMobile ? 70 : 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", alignItems: "center", gap: 10, padding: isMobile ? "10px 16px 0" : "10px 24px 0" }}>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.6, color: COLORS.amber, background: COLORS.amberSoft, padding: "4px 10px", borderRadius: 20, textTransform: "uppercase" }}>Demo mode</span>
          <button onClick={resetDemo} style={{ fontSize: 12.5, fontWeight: 600, color: COLORS.mute, background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: "5px 12px", cursor: "pointer" }}>Reset demo data</button>
          <button onClick={() => setLoggedIn(false)} style={{ fontSize: 12.5, fontWeight: 600, color: COLORS.mute, background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: "5px 12px", cursor: "pointer" }}>Log out</button>
        </div>
        {screen === "group" && <GroupDashboard onOpenHotel={openHotel} properties={hotels} onAddClick={() => setShowAddModal(true)} />}
        {screen === "hotel" && selectedHotel && (
          <HotelDashboard hotel={selectedHotel} hotels={hotels} onBack={() => setScreen("group")} onCalendar={() => setScreen("calendar")} onReports={() => setScreen("reports")} onSelectHotel={openHotel} />
        )}
        {screen === "calendar" && (
          <CalendarScreen
            hotel={selectedHotel}
            hotels={hotels}
            ratesByHotel={ratesByHotel}
            onRateChange={handleRateChange}
            onBack={() => setScreen(selectedHotel ? "hotel" : "group")}
            onSelectHotel={switchHotel}
          />
        )}
        {screen === "settings" && selectedHotel && (
          <SettingsScreen hotel={selectedHotel} onBack={() => setScreen("hotel")} onSave={handleSettingsSave} />
        )}
        {screen === "reports" && (
          <ReportsScreen hotel={selectedHotel} hotels={hotels} onBack={() => setScreen(selectedHotel ? "hotel" : "group")} onSelectHotel={switchHotel} />
        )}
        {screen === "guests" && (
          <GuestsScreen onBack={() => setScreen("group")} />
        )}
      </div>
      {selectedHotel && screen !== "guests" && <ChatBot hotel={selectedHotel} isMobile={isMobile} />}
      {showAddModal && <AddPropertyModal onClose={() => setShowAddModal(false)} onAdd={handleAddProperty} />}
    </div>
  );
}
