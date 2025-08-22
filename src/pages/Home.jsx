import Sidebar from "../components/Sidebar";

export default function Home() {
  return (
    <div className="flex w-full h-full items-center justify-center">
              {/* Body: Sidebar + Page Content */}
      <div className="flex flex-1 w-full">
        {/* Sidebar */}
        <aside className="w-67 bg-second-me h-screen pt-[90px]">
          <Sidebar />
        </aside>

        {/* Main Content */}
        <main className="flex-1 h-screen overflow-y-scroll p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
