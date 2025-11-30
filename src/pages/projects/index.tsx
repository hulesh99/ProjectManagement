import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Header from "@/src/components/Header/Header";

export default function ProjectsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [owned, setOwned] = useState<any[]>([]);
  const [shared, setShared] = useState<any[]>([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const res = await fetch("/api/projects");
    if (res.status === 401) {
      router.push("/login");
      return;
    }

    const data = await res.json();
    setOwned(data.owned);
    setShared(data.shared);
    setLoading(false);
  }

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-slate-600 text-lg">Loading...</div>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="max-w-5xl mx-auto">
        <Header />

        <div className="flex justify-between items-center mb-8 mt-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
            <p className="text-slate-600 mt-1">Manage and organize your work</p>
          </div>

          <button
            onClick={async () => {
              const name = prompt("Project name?");
              if (!name) return;

              await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
              });

              load();
            }}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg font-semibold text-white"
          >
            + New Project
          </button>
        </div>

        {/* Owned Projects */}
        <div className="mb-12">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Your Projects
          </h2>

          {owned.length === 0 && (
            <div className="bg-white rounded-xl p-8 text-center border border-slate-200">
              <p className="text-slate-500">
                No projects yet. Create your first one to get started!
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {owned.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-purple-300 transition-all flex flex-col justify-between"
              >
                {/* TOP SECTION */}
                <div onClick={() => router.push(`/projects/${p.id}`)} className="cursor-pointer flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-lg">
                        {p.name.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/projects/${p.id}`);
                      }}
                      className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-all text-sm font-medium"
                    >
                      Open
                    </button>
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900">{p.name}</h3>
                </div>

                {/* BOTTOM ACTION BUTTONS */}
                <div className="mt-6 flex justify-between border-t pt-4 text-slate-500">
                  {/* Edit */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const name = prompt("New project name?", p.name);
                      if (!name) return;

                      await fetch(`/api/projects/${p.id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ name }),
                      });

                      load();
                    }}
                    className="hover:text-blue-600 transition text-sm"
                  >
                    ✏️ Edit
                  </button>

                  {/* Share */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const username = prompt("Enter username to share with:");
                      if (!username) return;

                      const res = await fetch(`/api/projects/${p.id}/shares`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ username }),
                      });

                      if (!res.ok) {
                        const js = await res.json();
                        alert(js.error || "Failed to share");
                      } else {
                        alert("Shared successfully");
                      }
                    }}
                    className="hover:text-purple-600 transition text-sm"
                  >
                    🤝 Share
                  </button>

                  {/* Delete */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (!confirm("Delete this project?")) return;

                      const res = await fetch(`/api/projects/${p.id}`, { method: "DELETE" });

                      if (res.ok) load();
                      else alert("Failed to delete project");
                    }}
                    className="hover:text-red-600 transition text-sm"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shared Projects */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Shared With You
          </h2>

          {shared.length === 0 && (
            <div className="bg-white rounded-xl p-8 text-center border border-slate-200">
              <p className="text-slate-500">No shared projects yet.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shared.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
                onClick={() => router.push(`/projects/${p.id}`)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {p.name.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/projects/${p.id}`);
                    }}
                    className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-all text-sm font-medium group-hover:bg-blue-100 group-hover:text-blue-700"
                  >
                    Open
                  </button>
                </div>

                <h3 className="text-lg font-semibold text-slate-900 mb-1">
                  {p.name}
                </h3>
                <p className="text-sm text-slate-500">by {p.owner.username}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
