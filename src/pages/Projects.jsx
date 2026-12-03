import React from "react";
import { Navigate, useParams } from "react-router-dom";
import useProjectDoc from "@/hooks/useProjectDoc";
import NumberedList from "@/components/planner/NumberedList";
import NotesSection from "@/components/planner/NotesSection";
import HubTopBand from "@/components/hub/HubTopBand";

const blank = (n) => Array.from({ length: n }, () => ({ text: "" }));
const INITIAL = { title: "", goals: blank(2), todos: blank(6), notes: [""] };

export default function Projects() {
  const { id } = useParams();
  const [doc, setDoc, loaded] = useProjectDoc(id, INITIAL);
  const set = (patch) => setDoc({ ...doc, ...patch });

  // A project is opened from the projects window, so it always has an id.
  if (!id) return <Navigate to="/projects" replace />;

  return (
    <div className="min-h-screen bg-white pb-28">
      <HubTopBand label="Projects" />

      {!loaded ? (
        <div className="px-4 mt-6 w-6 h-6 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" />
      ) : (
        <div className="px-4 mt-5 max-w-3xl mx-auto">
          <input
            value={doc.title}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="Project name"
            className="w-full text-2xl font-bold outline-none border-b border-gray-200 pb-1 mb-6"
          />
          <div className="grid grid-cols-2 gap-5">
            <div>
              <h3 className="font-bold text-gray-900 text-lg mb-3">Goals</h3>
              <NumberedList items={doc.goals} onChange={(goals) => set({ goals })} addLabel="add goal" withDate />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg mb-3 text-center">To-Do List</h3>
              <NumberedList items={doc.todos} onChange={(todos) => set({ todos })} addLabel="add item" />
            </div>
          </div>
          <NotesSection notes={doc.notes} onChange={(notes) => set({ notes })} />
        </div>
      )}
    </div>
  );
}