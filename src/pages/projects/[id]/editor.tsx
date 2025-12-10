import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Tldraw = dynamic(
  () => import("@tldraw/tldraw").then((m) => m.Tldraw),
  { ssr: false }
);

export default function WhiteboardEditor() {
  const router = useRouter();
  const { id, wb } = router.query;

  const [editor, setEditor] = useState<any>(null);
  const [snapshot, setSnapshot] = useState<any>(null);
  const [whiteboardName, setWhiteboardName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (router.isReady) {
      loadWhiteboard();
    }
  }, [router.isReady]);

  
  // Ensure snapshot is applied even if it arrives after the editor mounts
  useEffect(() => {
    if (editor && snapshot && typeof editor.loadSnapshot === "function") {
      editor.loadSnapshot(snapshot);
    }
  }, [editor, snapshot]);

  async function loadWhiteboard() {
    const res = await fetch(`/api/projects/${id}/whiteboards/${wb}`);
    const data = await res.json();

    const parsed = data.whiteboard?.data
      ? JSON.parse(data.whiteboard.data)
      : null;

    setWhiteboardName(data.whiteboard?.name || "Untitled");
    setSnapshot(parsed);
    setLoading(false);
  }

  async function handleSave() {
    if (!editor) return;

    const snap = editor.getSnapshot();

    await fetch(`/api/projects/${id}/whiteboards/${wb}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: JSON.stringify(snap) }),
    });

    alert("Saved!");
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <button
          onClick={() => router.push(`/projects/${id}`)}
          className="text-slate-600 hover:text-slate-900 font-medium flex items-center gap-2 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold text-slate-900">{whiteboardName}</h1>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-lg font-semibold text-white shadow-md transition-all"
        >
          Save
        </button>
      </div>

      <div className="flex-1 bg-white">
        <Tldraw
          onMount={(ed) => {
            setEditor(ed);

            if (snapshot) {
              ed.loadSnapshot(snapshot);
            }
          }}
        />
      </div>
    </div>
  );
}
