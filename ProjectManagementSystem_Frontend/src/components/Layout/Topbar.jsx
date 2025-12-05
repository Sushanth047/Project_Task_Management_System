import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { FiBell, FiSearch, FiLogOut } from "react-icons/fi";
import { logout } from "../../api/authService";

const SEARCH_PATHS = [
  "/admin/projects",
  "/admin/tasks",
  "/admin/manage-tasks", // added so search appears on the alternate admin tasks route as well
  "/user/projects",
  "/user/my-tasks",
];

export default function Topbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const showSearch = SEARCH_PATHS.some((p) => location.pathname.startsWith(p));
  const initialQ = searchParams.get("q") || "";
  const [q, setQ] = useState(initialQ);
  const debounceRef = useRef(null);

  useEffect(() => {
    // sync when user navigates and q param changes elsewhere
    setQ(searchParams.get("q") || "");
  }, [location.pathname, searchParams]);

  function doLogout() {
    logout();
    navigate("/login");
  }

  function updateQueryParam(newQ) {
    const sp = new URLSearchParams(Object.fromEntries(searchParams.entries()));
    if (newQ && newQ.trim() !== "") sp.set("q", newQ.trim());
    else sp.delete("q");
    setSearchParams(sp, { replace: true });
  }

  function onChange(e) {
    const val = e.target.value;
    setQ(val);
    // debounce updates to URL so we don't spam history
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => updateQueryParam(val), 350);
  }

  function onKeyDown(e) {
    if (e.key === "Enter") {
      // immediate apply
      if (debounceRef.current) clearTimeout(debounceRef.current);
      updateQueryParam(q);
    }
  }

  return (
    <header className="w-full bg-white border-b shadow-sm px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="text-xl text-indigo-600">📁</div>
          <div className="text-lg font-semibold">Project Task Management System</div>
        </div>
      </div>

      {/* Centered search — only on specific pages */}
      <div className="flex-1 flex justify-center">
        {showSearch ? (
          <div className="w-full max-w-2xl">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={q}
                onChange={onChange}
                onKeyDown={onKeyDown}
                placeholder="Search projects or tasks..."
                className="w-full pl-10 pr-4 py-2 border rounded-full shadow-sm focus:outline-none"
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-6">
        <Link to="/notifications" className="relative">
          <FiBell size={22} />
        </Link>

        <button onClick={doLogout} className="text-gray-700 hover:text-red-500">
          <FiLogOut size={22} />
        </button>
      </div>
    </header>
  );
}
