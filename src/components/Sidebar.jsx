import { Link } from "react-router-dom";
import Tooltip from "./tooltip";
  import { useLocation } from "react-router-dom";
export default function Sidebar({ isOpen, onClose, isCollapsed, onToggleCollapse }) {
  const location = useLocation();

  const menuItems = [
    {
      icons: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 15 15"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8.125 5.625V1.875H13.125V5.625H8.125ZM1.875 8.125V1.875H6.875V8.125H1.875ZM8.125 13.125V6.875H13.125V13.125H8.125ZM1.875 13.125V9.375H6.875V13.125H1.875Z"
            fill="currentColor"
          />
        </svg>
      ),
      name: "Dashboard",
      url: "/",
    },
    {
      icons: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 15 15"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M2.34375 2.10938H6.79687C6.92632 2.10938 7.03125 2.21431 7.03125 2.34375V6.79688C7.03125 6.92633 6.92632 7.03125 6.79687 7.03125H2.34375C2.2143 7.03125 2.10938 6.92633 2.10938 6.79688V2.34375C2.10938 2.21431 2.2143 2.10938 2.34375 2.10938ZM10.6101 1.73829L13.2617 4.38995C13.3532 4.48147 13.3532 4.62986 13.2617 4.7214L10.6101 7.37305C10.5185 7.46457 10.3701 7.46457 10.2786 7.37305L7.62696 4.72139C7.53543 4.62986 7.53543 4.48147 7.62696 4.38994L10.2786 1.73829C10.3701 1.64677 10.5185 1.64677 10.6101 1.73829ZM2.34375 7.96875H6.79687C6.92632 7.96875 7.03125 8.07368 7.03125 8.20313V12.6563C7.03125 12.7857 6.92632 12.8906 6.79687 12.8906H2.34375C2.2143 12.8906 2.10938 12.7857 2.10938 12.6563V8.20313C2.10938 8.07368 2.2143 7.96875 2.34375 7.96875ZM8.20312 7.96875H12.6562C12.7857 7.96875 12.8906 8.07368 12.8906 8.20313V12.6563C12.8906 12.7857 12.7857 12.8906 12.6562 12.8906H8.20312C8.07368 12.8906 7.96875 12.7857 7.96875 12.6563V8.20313C7.96875 8.07368 8.07368 7.96875 8.20312 7.96875Z"
            fill="currentColor"
          />
        </svg>
      ),
      name: "Produk",
      url: "/Product",
    },
    {
      icons: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H17M17 13V16.5M9 19.5C9.8284 19.5 10.5 20.1716 10.5 21S9.8284 22.5 9 22.5 7.5 21.8284 7.5 21 8.1716 19.5 9 19.5ZM20 19.5C20.8284 19.5 21.5 20.1716 21.5 21S20.8284 22.5 20 22.5 18.5 21.8284 18.5 21 19.1716 19.5 20 19.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      name: "Kasir",
      url: "/Kasir",
    },
    {
      icons: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H17M17 13V16.5M9 19.5C9.8284 19.5 10.5 20.1716 10.5 21S9.8284 22.5 9 22.5 7.5 21.8284 7.5 21 8.1716 19.5 9 19.5ZM20 19.5C20.8284 19.5 21.5 20.1716 21.5 21S20.8284 22.5 20 22.5 18.5 21.8284 18.5 21 19.1716 19.5 20 19.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      name: "Product",
      url: "/admin/Product",
    },
  ];

  const isActive = (url) => {
    if (url === "/" && location.pathname === "/") return true;
    if (url !== "/" && location.pathname.startsWith(url)) return true;
    return false;
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed lg:static inset-y-0 left-0 z-50 
        ${isCollapsed ? "w-16" : "w-64"} 
        bg-slate-900 border-r border-slate-700
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        flex flex-col
      `}
      >
        {/* Sidebar Header */}
        <div
          className={`
          flex items-center justify-between p-4 border-b border-slate-700
          ${isCollapsed ? "px-2" : "px-4"}
        `}
        >
          {!isCollapsed && (
            <h2 className="text-xl font-bold text-white">Dashboard</h2>
          )}

          {/* Toggle Collapse Button - Desktop Only */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:block p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                isCollapsed ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* Close Button - Mobile Only */}
          <button
            onClick={onClose}
            className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item, index) => {
            const active = isActive(item.url);
            return (
              <Link
                key={index}
                to={item.url}
                onClick={() => {
                  // Close mobile sidebar when navigating
                  if (window.innerWidth < 1024) {
                    onClose();
                  }
                }}
                className={`
                  flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group
                  ${
                    active
                      ? "bg-blue-600 text-white shadow-lg"
                      : "text-slate-300 hover:text-white hover:bg-slate-800"
                  }
                  ${isCollapsed ? "justify-center" : ""}
                `}
                title={isCollapsed ? item.name : ""}
              >
                <div
                  className={`
                  flex-shrink-0 transition-colors duration-200
                  ${
                    active
                      ? "text-white"
                      : "text-slate-400 group-hover:text-white"
                  }
                `}
                >
                  {item.icons}
                </div>

                {!isCollapsed && (
                  <span className="font-medium transition-colors duration-200">
                    {item.name}
                  </span>
                )}

                {/* Active indicator when collapsed */}
                {isCollapsed && active && (
                  <div className="absolute left-0 w-1 h-6 bg-blue-400 rounded-r-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div
          className={`
          border-t border-slate-700 p-4
          ${isCollapsed ? "px-2" : "px-4"}
        `}
        >
          {!isCollapsed ? (
            <div className="flex items-center gap-3 text-slate-400">
              <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  Admin User
                </p>
                <p className="text-xs text-slate-400 truncate">
                  admin@example.com
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center text-slate-400">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
