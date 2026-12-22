import { NavLink } from "react-router-dom";
import { LayoutDashboard, Boxes, BarChart3 } from "lucide-react";

export default function AdminTabs() {
  return (
    <nav className="admin-tabs" aria-label="Admin sections">
      <NavLink to="/admin" end><LayoutDashboard size={17} /> Dashboard</NavLink>
      <NavLink to="/admin/inventory"><Boxes size={17} /> Inventory</NavLink>
      <NavLink to="/admin/analytics"><BarChart3 size={17} /> Analytics</NavLink>
    </nav>
  );
}
