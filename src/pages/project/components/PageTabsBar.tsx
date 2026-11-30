import { useState } from "react";
import { Plus, Globe, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addProjectPage } from "../api";
import { showToast } from "../../../store/toast.store";
import Button, { ButtonVariant } from "../../../components/Button";

type PageItem = {
  id: string;
  name: string;
  route: string;
  description?: string | null;
  rules?: string | null;
  order?: number;
};

type Props = {
  projectId: string;
  pages: PageItem[];
  activePageId: string | null;
  onSelectPage: (pageId: string) => void;
};

const PageTabsBar = ({
  projectId,
  pages = [],
  activePageId,
  onSelectPage,
}: Props) => {
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showRulesDrawer, setShowRulesDrawer] = useState(false);
  const [newPageName, setNewPageName] = useState("");
  const [newPageRoute, setNewPageRoute] = useState("");
  const [newPageRules, setNewPageRules] = useState("");

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];

  const { mutate: createPage, isPending } = useMutation({
    mutationFn: (data: { name: string; route: string; rules?: string }) =>
      addProjectPage(projectId, data),
    onSuccess: (res: any) => {
      showToast({ type: "success", message: "Page created successfully!" });
      setIsAddModalOpen(false);
      setNewPageName("");
      setNewPageRoute("");
      setNewPageRules("");
      queryClient.invalidateQueries({ queryKey: ["projects", projectId] });
      if (res?.data?.id) {
        onSelectPage(res.data.id);
      }
    },
    onError: (err: any) => {
      showToast({
        type: "error",
        message: err?.response?.data?.message || "Failed to create page",
      });
    },
  });

  const handleAddPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageName.trim() || !newPageRoute.trim()) {
      showToast({ type: "error", message: "Name and Route are required" });
      return;
    }
    const formattedRoute = newPageRoute.startsWith("/")
      ? newPageRoute
      : `/${newPageRoute}`;
    createPage({
      name: newPageName.trim(),
      route: formattedRoute.trim(),
      rules: newPageRules.trim(),
    });
  };

  return (
    <div className="bg-white border-b border-slate-200 shadow-sm flex flex-col">
      {/* Top Bar: Mini Browser URL & Page Tabs */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 gap-4">
        {/* Left: Project Routes Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-2 flex items-center gap-1 shrink-0">
            <Globe size={13} className="text-slate-400" /> Routes:
          </span>

          {pages.map((page) => {
            const isActive =
              page.id === activePageId || (!activePageId && page === pages[0]);
            return (
              <button
                key={page.id}
                onClick={() => onSelectPage(page.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{page.name}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isActive
                      ? "bg-slate-800 text-amber-300"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {page.route}
                </span>
              </button>
            );
          })}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-amber-600 hover:bg-amber-50 border border-dashed border-amber-300 transition-colors shrink-0 ml-1 cursor-pointer"
          >
            <Plus size={14} /> Add Route
          </button>
        </div>

        {/* Right: Active Page Spec & Rules Toggle */}
        {activePage && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowRulesDrawer(!showRulesDrawer)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                showRulesDrawer || activePage.rules
                  ? "bg-amber-50 border-amber-300 text-amber-900"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <BookOpen size={14} className="text-amber-600" />
              <span>Page Rules & Specs</span>
              {showRulesDrawer ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        )}
      </div>

      {/* Collapsible Page Specification / Business Rules Card */}
      {showRulesDrawer && activePage && (
        <div className="px-6 py-3 bg-amber-50/70 border-b border-amber-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs animate-in fade-in duration-200">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-slate-900 text-sm">{activePage.name}</span>
              <span className="font-mono bg-amber-200 text-amber-900 px-2 py-0.5 rounded text-[11px] font-semibold">
                {activePage.route}
              </span>
            </div>
            {activePage.description && (
              <p className="text-slate-600 mb-1">{activePage.description}</p>
            )}
            <div className="mt-1 flex items-start gap-1.5">
              <span className="font-bold text-amber-900 shrink-0">📌 Business Rules:</span>
              <span className="text-slate-800 font-medium">
                {activePage.rules || "No page-level rules specified yet. Click a section or button below to inspect element-level rules."}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Add Route Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Add New Route</h3>
            <p className="text-xs text-slate-500 mb-4">
              Add a new page/route to this project (e.g. /login, /dashboard, /chat).
            </p>

            <form onSubmit={handleAddPage} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Page Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chat Rooms"
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Route Path
                </label>
                <input
                  type="text"
                  placeholder="e.g. /chat"
                  value={newPageRoute}
                  onChange={(e) => setNewPageRoute(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Page Rules & Specification (Optional)
                </label>
                <textarea
                  placeholder="e.g. User must be authenticated; displays list of active channels on left..."
                  value={newPageRules}
                  onChange={(e) => setNewPageRules(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant={ButtonVariant.GHOST}
                  onClick={() => setIsAddModalOpen(false)}
                  type="button"
                >
                  Cancel
                </Button>
                <Button
                  variant={ButtonVariant.PRIMARY}
                  type="submit"
                  disabled={isPending}
                >
                  {isPending ? "Creating..." : "Create Route"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PageTabsBar;
