import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Pencil, Plus, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import HubTopBand from "@/components/hub/HubTopBand";

const blank = (n) => Array.from({ length: n }, () => ({ text: "" }));
const NEW_DOC = { title: "", goals: blank(2), todos: blank(6), notes: [""] };

/* The projects window: every project you've made, one tap from the one you
   manage. Each name can be renamed with its pencil, and a new one starts here. */
export default function ProjectList() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const u = await base44.auth.me().catch(() => null);
      if (!active) return;
      setMe(u);
      if (u) {
        const res = await base44.entities.PlannerDoc
          .filter({ user_id: u.id, key: "project" }, { sort: "created_date", limit: 100 })
          .catch(() => ({ items: [] }));
        if (!active) return;
        setProjects(res.items || []);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const startEdit = (p) => {
    setEditingId(p.id);
    setDraft(p.data?.title || "");
  };

  const saveTitle = async (p) => {
    const title = draft.trim();
    setEditingId(null);
    setProjects((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, data: { ...(x.data || {}), title } } : x))
    );
    await base44.entities.PlannerDoc.update(p.id, { data: { ...(p.data || {}), title } });
  };

  const addProject = async () => {
    if (!me || busy) return;
    setBusy(true);
    const doc = await base44.entities.PlannerDoc.create({
      user_id: me.id,
      key: "project",
      data: NEW_DOC,
    });
    navigate(`/project/${doc.id}`);
  };

  return (
    <div className="min-h-screen bg-white pb-28">
      <HubTopBand label="Projects" />

      <div className="max-w-2xl mx-auto px-4 pt-5">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Your projects</h2>

        {loading && (
          <div className="w-6 h-6 mt-4 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" />
        )}

        {!loading && (
          <div className="rounded-2xl border border-gray-100 bg-white sk-lift-sm divide-y divide-gray-100">
            {projects.length === 0 && (
              <p className="px-4 py-5 text-sm text-gray-400">No projects yet.</p>
            )}

            {projects.map((p) => (
              <div key={p.id} className="flex items-center gap-2 px-4 py-3">
                {editingId === p.id ? (
                  <>
                    <input
                      autoFocus
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveTitle(p);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      placeholder="Project name"
                      className="flex-1 min-w-0 bg-transparent outline-none text-base font-semibold text-gray-900 border-b border-gray-200 pb-0.5"
                    />
                    <button
                      onClick={() => saveTitle(p)}
                      aria-label="Save name"
                      className="p-1.5 rounded-full text-[#2b4edb] hover:bg-blue-50"
                    >
                      <Check size={18} />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      aria-label="Cancel"
                      className="p-1.5 rounded-full text-gray-400 hover:bg-gray-50"
                    >
                      <X size={18} />
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to={`/project/${p.id}`}
                      className="flex-1 min-w-0 truncate text-base font-semibold text-[#2b4edb] hover:underline"
                    >
                      {p.data?.title?.trim() || "Untitled project"}
                    </Link>
                    <button
                      onClick={() => startEdit(p)}
                      aria-label="Edit project name"
                      className="p-1.5 rounded-full text-[#2b4edb] hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        <button
          onClick={addProject}
          disabled={busy}
          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#2b4edb] disabled:opacity-50"
        >
          <Plus size={16} />
          add project
        </button>
      </div>
    </div>
  );
}