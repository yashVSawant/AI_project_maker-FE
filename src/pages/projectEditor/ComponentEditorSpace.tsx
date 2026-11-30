import { useParams } from "react-router-dom";
import { useProjectStore } from "../../store/project.store";
import AiEditSection from "./AIEditSection";
import ManualEditSection from "./ManualEditSection";
import { X } from "lucide-react";

const ComponentEditorSpace = () => {
  const { projectId: pId } = useParams();
  const {
    projectId: storeProjectId,
    selectedComponentId,
    setSelectedComponentId,
  } = useProjectStore();

  const projectId = pId || storeProjectId;

  if (!selectedComponentId || !projectId) {
    return null;
  }

  return (
    <div className="w-[420px] max-w-[45%] bg-slate-50 border-l border-slate-200 p-5 flex flex-col gap-4 shadow-xl z-20">
      {/* HEADER */}
      <div className="w-full pb-2 sticky top-0 z-50 bg-slate-50 border-b border-slate-200">
        <div className="flex w-full justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Component Spec</h2>
          <button
            onClick={() => setSelectedComponentId(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-slate-500 mt-1 text-xs">
          Inspect, refine rules, or edit with AI.
        </p>
      </div>

      <div className="flex-1 overflow-auto rounded-lg flex flex-col pr-1 gap-4">
        <AiEditSection
          projectId={projectId}
          selectedComponentId={selectedComponentId}
        />

        <ManualEditSection
          projectId={projectId}
          selectedComponentId={selectedComponentId}
        />
      </div>
    </div>
  );
};

export default ComponentEditorSpace;
