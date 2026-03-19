import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout({ profile }: { profile: any }) {
  return (
    <div className="min-h-screen bg-ink flex">
      <Navbar profile={profile} />
      <main className="flex-1 ml-20 grid-bg min-h-screen">
        <div className="max-w-5xl mx-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
