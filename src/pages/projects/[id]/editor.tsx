import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Load TLDraw client-only
const Tldraw = dynamic(() => import("@tldraw/tldraw").then(m => m.Tldraw), {
  ssr: false,
});

export default function WhiteboardEditor() {
  const router = useRouter();
  const { id, wb } = router.query;

  const [snapshot, setSnapshot] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [whiteboardName, setWhiteboardName] = useState("");

  // Load whiteboard once route params are ready
  useEffect(() => {
    if (!id || !wb) return;
    loadWhiteboard();
  }, [id, wb]);

  // Fetch whiteboard snapshot from DB
  async function loadWhiteboard() {
    const res = await fetch(`/api/projects/${id}/whiteboards/${wb}`);
    const data = await res.json();

    const parsed = data.whiteboard?.data
      ? JSON.parse(data.whiteboard.data)
      : null;

    setSnapshot(parsed);
    setWhiteboardName(data.whiteboard?.name || "Whiteboard");
    setLoading(false);
  }

  // Save TLDraw snapshot to DB
  async function handleSave() {
    if (!editor) return;

    setSaving(true);

    // correct TLDraw v4 API
    const snap = editor.getSnapshot();
    const json = JSON.stringify(snap);

    await fetch(`/api/projects/${id}/whiteboards/${wb}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: json }),
    });

    setSaving(false);

    const btn = document.getElementById("save-btn");
    if (btn) {
      btn.textContent = "✓ Saved";
      setTimeout(() => (btn.textContent = "Save"), 1500);
    }
  }

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-600 text-lg">Loading whiteboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push(`/projects/${id}`)}
            className="text-slate-600 hover:text-slate-900 font-medium flex items-center gap-2 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <div className="h-6 w-px bg-slate-300" />

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
              <svg
                className="w-4 h-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <h1 className="text-lg font-semibold text-slate-900">
              {whiteboardName}
            </h1>
          </div>
        </div>

        {/* Save button */}
        <button
          id="save-btn"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-lg font-semibold text-white shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>

      {/* TLDraw Canvas */}
      <div className="flex-1 bg-white">
        <Tldraw
          autoFocus
          persistenceKey={`whiteboard-${wb}`}
          onMount={(editorInstance) => {
            setEditor(editorInstance);

            // LOAD snapshot into TLDraw (v4 correct logic)
            if (snapshot) {
              editorInstance.store.mergeRemoteChanges(() => {
                editorInstance.store.clear();

                Object.values(snapshot).forEach((record: any) => {
                  editorInstance.store.put([record]);
                });
              });
            }
          }}
        />
      </div>
    </div>
  );
}
