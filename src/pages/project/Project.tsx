import { useQuery } from "@tanstack/react-query";
import RenderComponent from "./components/RenderComponent";
import { getProject } from "./api";
import { useParams } from "react-router-dom";
import { useProjectStore } from "../../store/project.store";
import { useEffect } from "react";
import { extractConditions } from "../../utils/data.helper";
import ConfirmComponentUpdate from "./components/ConfirmComponentUpdate";
import ComponentEditorSpace from "../projectEditor/ComponentEditorSpace";
import ProjectRouteHeader, { type PageItem } from "./components/ProjectRouteHeader";

const Project = () => {
  const { projectId } = useParams();
  const {
    projectId: id,
    addConditions,
    clearConditions,
    setProjectQueryData,
    selectedPageId,
    setSelectedPageId,
  } = useProjectStore();

  const currentProjectId = projectId || id;
  const { data, isFetching } = useQuery({
    queryKey: ["projects", currentProjectId],
    queryFn: () =>
      getProject(currentProjectId!).then((res) => {
        setProjectQueryData(res);
        return res;
      }),
    enabled: Boolean(currentProjectId),
  });

  const rawData = data?.data as any;
  const rawPages = (rawData?.pages || []) as PageItem[];
  const compoents = rawData?.components || null;

  // If a project has no database pages yet, provide synthetic pages so route header is always active
  const effectivePages: PageItem[] =
    rawPages.length > 0
      ? rawPages
      : [
          {
            id: "default-main",
            name: "Main App",
            route: "/home",
            description: "Main application interface",
            rules: "",
            order: 0,
          },
        ];

  // Auto-select valid page
  useEffect(() => {
    if (!effectivePages || effectivePages.length === 0) return;

    const isValid = effectivePages.some((p) => p.id === selectedPageId);
    if (!isValid && effectivePages[0]?.id) {
      setSelectedPageId(effectivePages[0].id);
    }
  }, [effectivePages, selectedPageId, setSelectedPageId]);

  useEffect(() => {
    if (compoents) {
      const extractedConditions = extractConditions(compoents);
      addConditions(extractedConditions.conditionsArray);
    }
    return () => {
      clearConditions();
    };
  }, [compoents?.length]);

  const activePageId = selectedPageId || effectivePages[0]?.id;
  const activePage =
    effectivePages.find((p) => p.id === activePageId) || effectivePages[0];

  // Component filtering: strictly isolate components by page
  const displayedComponents = compoents
    ? rawPages.length > 0
      ? compoents.filter((c: any) => {
          if (c.pageId) return c.pageId === activePageId;
          // If component has no pageId (legacy unassigned), show only on the first page
          return activePageId === effectivePages[0]?.id;
        })
      : compoents
    : [];

  return (
    <div className="w-full h-full flex flex-col bg-slate-100 overflow-hidden">
      {/* Route Address Bar & Pagination Header */}
      {currentProjectId && (
        <ProjectRouteHeader
          projectId={currentProjectId}
          pages={effectivePages}
          activePageId={activePageId}
          onSelectPage={(pageId) => setSelectedPageId(pageId)}
        />
      )}

      {/* Main Canvas & Editor Workspace */}
      <div className="flex w-full flex-1 overflow-hidden">
        {/* Visual Canvas Area */}
        <div className="flex-1 overflow-auto p-6 flex flex-col items-center">
          {/* Browser-like Window Frame */}
          <div className="w-full max-w-6xl bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[calc(100vh-160px)] flex flex-col">
            {/* Window URL Header */}
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block" />
              </div>
              <div className="bg-white border border-slate-200 rounded-lg px-4 py-1 font-mono text-[11px] text-slate-600 flex items-center gap-1 shadow-inner">
                <span className="text-slate-400">preview:</span>
                <span className="font-semibold text-slate-800">
                  {activePage ? activePage.route : "/"}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-medium">
                {activePage ? activePage.name : "Page View"}
              </div>
            </div>

            {/* Canvas Body */}
            <div className="flex-1 p-6 relative">
              {isFetching ? (
                <div className="flex items-center justify-center h-64 text-slate-400 font-medium text-sm">
                  Loading project preview...
                </div>
              ) : displayedComponents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <p className="text-slate-600 font-semibold mb-1">
                    No components on {activePage ? activePage.route : "this page"} yet
                  </p>
                  <p className="text-xs text-slate-400 max-w-sm mb-4">
                    This route is empty. Use the AI Edit or Manual Editor on the right to build components for this page.
                  </p>
                </div>
              ) : (
                displayedComponents.map((c: any) => (
                  <RenderComponent {...c} key={c.id} />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side Component & Rules Editor */}
        <ComponentEditorSpace />
      </div>

      <ConfirmComponentUpdate />
    </div>
  );
};

export default Project;
