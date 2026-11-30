import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Settings2,
  Trash2,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addProjectPage, updateProjectPage, deleteProjectPage } from "../api";
import { showToast } from "../../../store/toast.store";
import Button, { ButtonVariant } from "../../../components/Button";

export type PageItem = {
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

const ProjectRouteHeader = ({
  projectId,
  pages = [],
  activePageId,
  onSelectPage,
}: Props) => {
  const queryClient = useQueryClient();

  const activePageIndex = pages.findIndex((p) => p.id === activePageId);
  const activePage = pages[activePageIndex] || pages[0];

  const [routeInput, setRouteInput] = useState(activePage?.route || "/");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showRulesDrawer, setShowRulesDrawer] = useState(false);

  // Edit page form states
  const [editName, setEditName] = useState(activePage?.name || "");
  const [editRoute, setEditRoute] = useState(activePage?.route || "");
  const [editDescription, setEditDescription] = useState(activePage?.description || "");
  const [editRules, setEditRules] = useState(activePage?.rules || "");

  // Add page form states
  const [newName, setNewName] = useState("");
  const [newRoute, setNewRoute] = useState("");
  const [newRules, setNewRules] = useState("");

  useEffect(() => {
    if (activePage) {
      setRouteInput(activePage.route);
      setEditName(activePage.name);
      setEditRoute(activePage.route);
      setEditDescription(activePage.description || "");
      setEditRules(activePage.rules || "");
    }
  }, [activePage?.id]);

  // Handle route input submit
  const handleRouteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = routeInput.trim().startsWith("/")
      ? routeInput.trim()
      : `/${routeInput.trim()}`;

    // Find existing page with this route
    const existing = pages.find(
      (p) => p.route.toLowerCase() === formatted.toLowerCase()
    );

    if (existing) {
      onSelectPage(existing.id);
      showToast({ type: "success", message: `Navigated to ${existing.name}` });
    } else {
      // Suggest creating this new route
      setNewRoute(formatted);
      setNewName(
        formatted
          .replace("/", "")
          .replace("-", " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()) || "New Page"
      );
      setIsAddModalOpen(true);
    }
  };

  // Create Page Mutation
  const { mutate: createPage, isPending: isCreating } = useMutation({
    mutationFn: (data: { name: string; route: string; rules?: string }) =>
      addProjectPage(projectId, data),
    onSuccess: (res: any) => {
      showToast({ type: "success", message: "Page created successfully!" });
      setIsAddModalOpen(false);
      setNewName("");
      setNewRoute("");
      setNewRules("");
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

  // Update Page Mutation
  const { mutate: updatePage, isPending: isUpdating } = useMutation({
    mutationFn: (data: {
      name?: string;
      route?: string;
      description?: string;
      rules?: string;
    }) => updateProjectPage(activePage.id, data),
    onSuccess: () => {
      showToast({ type: "success", message: "Page updated successfully!" });
      setIsEditModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["projects", projectId] });
    },
    onError: (err: any) => {
      showToast({
        type: "error",
        message: err?.response?.data?.message || "Failed to update page",
      });
    },
  });

  // Delete Page Mutation
  const { mutate: deletePage, isPending: isDeleting } = useMutation({
    mutationFn: (pageId: string) => deleteProjectPage(pageId),
    onSuccess: () => {
      showToast({ type: "success", message: "Page deleted" });
      setIsEditModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["projects", projectId] });
      const remaining = pages.filter((p) => p.id !== activePage.id);
      if (remaining.length > 0) {
        onSelectPage(remaining[0].id);
      }
    },
    onError: (err: any) => {
      showToast({
        type: "error",
        message: err?.response?.data?.message || "Failed to delete page",
      });
    },
  });

  const handlePrevPage = () => {
    if (activePageIndex > 0) {
      onSelectPage(pages[activePageIndex - 1].id);
    }
  };

  const handleNextPage = () => {
    if (activePageIndex < pages.length - 1) {
      onSelectPage(pages[activePageIndex + 1].id);
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 shadow-sm flex flex-col z-30">
      {/* Route Address Bar & Controls */}
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Pagination Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handlePrevPage}
            disabled={activePageIndex <= 0}
            title="Previous Page"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>

          <span className="text-xs font-semibold text-slate-500 px-1">
            {pages.length > 0
              ? `Page ${activePageIndex + 1} of ${pages.length}`
              : "0 Pages"}
          </span>

          <button
            onClick={handleNextPage}
            disabled={activePageIndex >= pages.length - 1}
            title="Next Page"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Center: Interactive Route Input Field (Browser URL bar) */}
        <form
          onSubmit={handleRouteSubmit}
          className="flex-1 max-w-xl flex items-center bg-slate-50 hover:bg-white border border-slate-300 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-100 rounded-xl px-3 py-1 transition-all"
        >
          <Search size={14} className="text-slate-400 mr-2 shrink-0" />
          <span className="text-xs text-slate-400 font-mono select-none mr-0.5">
            route:
          </span>
          <input
            type="text"
            value={routeInput}
            onChange={(e) => setRouteInput(e.target.value)}
            placeholder="Type a route like /login, /home, /chat and press Enter..."
            className="flex-1 bg-transparent text-xs font-mono font-medium text-slate-800 outline-none"
          />

          {/* Quick Route Dropdown Selector */}
          {pages.length > 0 && (
            <select
              value={activePage?.id || ""}
              onChange={(e) => {
                const target = pages.find((p) => p.id === e.target.value);
                if (target) onSelectPage(target.id);
              }}
              className="bg-transparent text-xs font-medium text-slate-600 outline-none cursor-pointer border-l border-slate-200 pl-2 ml-2"
            >
              {pages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.route})
                </option>
              ))}
            </select>
          )}

          <button
            type="submit"
            title="Navigate to route"
            className="ml-2 text-slate-400 hover:text-amber-600 p-0.5 rounded cursor-pointer"
          >
            <ArrowRight size={14} />
          </button>
        </form>

        {/* Right: Actions (Update Page, Page Rules, + New Route) */}
        <div className="flex items-center gap-2 shrink-0">
          {activePage && (
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-xs"
            >
              <Settings2 size={14} className="text-slate-500" />
              <span>Update Page</span>
            </button>
          )}

          {activePage && (
            <button
              onClick={() => setShowRulesDrawer(!showRulesDrawer)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                showRulesDrawer || activePage.rules
                  ? "bg-amber-50 border-amber-300 text-amber-900"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <BookOpen size={14} className="text-amber-600" />
              <span>Rules</span>
            </button>
          )}

          <button
            onClick={() => {
              setNewName("");
              setNewRoute("");
              setNewRules("");
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-500 text-slate-950 transition-all cursor-pointer shadow-xs"
          >
            <Plus size={14} />
            <span>Add Route</span>
          </button>
        </div>
      </div>

      {/* Collapsible Page Specification / Business Rules Card */}
      {showRulesDrawer && activePage && (
        <div className="px-6 py-3 bg-amber-50/80 border-t border-amber-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs animate-in fade-in duration-200">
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
                {activePage.rules || "No page rules specified yet. Click 'Update Page' to define requirements."}
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="text-amber-800 hover:text-amber-950 font-semibold underline text-xs shrink-0 cursor-pointer"
          >
            Edit Specifications
          </button>
        </div>
      )}

      {/* UPDATE PAGE MODAL */}
      {isEditModalOpen && activePage && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Update Page & Route
              </h3>
              {pages.length > 1 && (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => {
                    if (
                      confirm(`Are you sure you want to delete "${activePage.name}"?`)
                    ) {
                      deletePage(activePage.id);
                    }
                  }}
                  className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={14} /> Delete Page
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updatePage({
                  name: editName.trim(),
                  route: editRoute.trim().startsWith("/")
                    ? editRoute.trim()
                    : `/${editRoute.trim()}`,
                  description: editDescription.trim(),
                  rules: editRules.trim(),
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Page Title
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Route URL
                </label>
                <input
                  type="text"
                  value={editRoute}
                  onChange={(e) => setEditRoute(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={2}
                  placeholder="What is this page about?"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Page Business Rules & Requirements
                </label>
                <textarea
                  value={editRules}
                  onChange={(e) => setEditRules(e.target.value)}
                  rows={4}
                  placeholder="Specify validation rules, authentication requirements, redirects, etc."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant={ButtonVariant.GHOST}
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant={ButtonVariant.PRIMARY}
                  type="submit"
                  disabled={isUpdating}
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE NEW ROUTE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Add New Route
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter the route path and name to create a dedicated page.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createPage({
                  name: newName.trim(),
                  route: newRoute.trim().startsWith("/")
                    ? newRoute.trim()
                    : `/${newRoute.trim()}`,
                  rules: newRules.trim(),
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Page Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chat Room"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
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
                  value={newRoute}
                  onChange={(e) => setNewRoute(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Page Rules (Optional)
                </label>
                <textarea
                  placeholder="e.g. Only accessible by authenticated users..."
                  value={newRules}
                  onChange={(e) => setNewRules(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant={ButtonVariant.GHOST}
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant={ButtonVariant.PRIMARY}
                  type="submit"
                  disabled={isCreating}
                >
                  {isCreating ? "Creating..." : "Create Route"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectRouteHeader;
