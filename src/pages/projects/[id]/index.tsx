import Header from "@/src/components/Header/Header";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function ProjectDetails() {
  const router = useRouter();
  const { id } = router.query;

  const [project, setProject] = useState<any>(null);
  const [whiteboards, setWhiteboards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    load();
  }, [id]);

  async function load() {
    const res = await fetch(`/api/projects/${id}`);
    const data = await res.json();

    setProject(data.project);
    setWhiteboards(data.whiteboards);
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
        <button
          className="mb-6 text-sm text-slate-600 hover:text-slate-900 font-medium flex items-center gap-2 transition-colors mt-4"
          onClick={() => router.push("/projects")}
        >
          <span>←</span> Back to Projects
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-2xl">
                  {project.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">
                  {project.name}
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  {whiteboards.length} whiteboard
                  {whiteboards.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <button
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg font-semibold text-white"
              onClick={async () => {
                const name = prompt("Whiteboard name?");
                if (!name) return;

                await fetch(`/api/projects/${id}/whiteboards`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ name }),
                });

                load();
              }}
            >
              + New Whiteboard
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Whiteboards
          </h2>

          {whiteboards.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <p className="text-slate-500 mb-2">No whiteboards yet</p>
              <p className="text-slate-400 text-sm">
                Create your first whiteboard to start collaborating
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {whiteboards.map((w) => (
                <div
                  key={w.id}
                  className="bg-white border border-slate-200 p-5 rounded-xl hover:shadow-md hover:border-purple-300 transition-all cursor-pointer group"
                  onClick={() =>
                    router.push(`/projects/${id}/editor?wb=${w.id}`)
                  }
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-purple-100 transition-colors">
                        <svg
                          className="w-5 h-5 text-slate-600 group-hover:text-purple-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                      </div>
                      <span className="font-semibold text-slate-900">
                        {w.name}
                      </span>
                    </div>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (!confirm("Delete this whiteboard?")) return;

                        const res = await fetch(
                          `/api/projects/${id}/whiteboards/${w.id}`,
                          {
                            method: "DELETE",
                          }
                        );

                        if (res.ok) load();
                        else alert("Failed to delete whiteboard");
                      }}
                      className="text-red-400 hover:text-red-600 transition-colors"
                      title="Delete whiteboard"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
