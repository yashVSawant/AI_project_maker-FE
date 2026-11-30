import { useState } from "react";
import ChatInput from "../../../components/ChatInput";
import useSpeechToText from "../../../hooks/useSpeechToText";
import { generateProject } from "../api";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Sparkles, Compass, Layers } from "lucide-react";
import { useProjectStore } from "../../../store/project.store";
import { useNavigate } from "react-router-dom";
import { showToast } from "../../../store/toast.store";

const PROMPT_SUGGESTIONS = [
  {
    title: "Team Chat Application",
    prompt: "Create a modern real-time team chat app with direct messages and channel rooms.",
    routes: "/login, /home, /chat",
  },
  {
    title: "CRM Customer Dashboard",
    prompt: "Create a customer relationship dashboard with lead tracking and deals table.",
    routes: "/login, /dashboard, /leads, /deals",
  },
  {
    title: "Online Store & Checkout",
    prompt: "Create an e-commerce storefront with product cards and cart view.",
    routes: "/store, /cart, /checkout",
  },
];

const Chat = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<
    { text: string; isUser: boolean; time: Date; routes?: string }[]
  >([]);
  const [input, setInput] = useState("");
  const [customRoutes, setCustomRoutes] = useState("");
  const [showRoutesInput, setShowRoutesInput] = useState(false);
  const { setProjectId } = useProjectStore();

  const { listening, startListening, stopListening } = useSpeechToText({
    onResult: (text) => {
      setInput((prev) => prev + " " + text);
    },
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ["chat"],
    mutationFn: (payload: { promt: string; routes?: string[] }) =>
      generateProject(payload),
    onSuccess: (data: any) => {
      const pId = data?.data?.projectId || data?.projectId;
      if (pId) {
        setProjectId(pId);
        showToast({
          type: "success",
          message: "Project created with multi-page routes!",
        });
        navigate(`/project/${pId}`);
      }
    },
    onError: (err: any) => {
      showToast({
        type: "error",
        message:
          err?.response?.data?.message ||
          "Failed to generate project. Please check your prompt and try again.",
      });
    },
  });

  const sendMessage = () => {
    if (!input.trim() || isPending) return;

    const parsedRoutes = customRoutes.trim()
      ? customRoutes
          .split(",")
          .map((r) => r.trim())
          .filter((r) => r.length > 0)
      : undefined;

    setMessages((prev) => [
      ...prev,
      {
        text: input,
        isUser: true,
        time: new Date(),
        routes: customRoutes.trim() || undefined,
      },
    ]);

    mutate({
      promt: input.trim(),
      routes: parsedRoutes,
    });

    setInput("");
  };

  const handleSuggestionClick = (suggestion: (typeof PROMPT_SUGGESTIONS)[0]) => {
    setInput(suggestion.prompt);
    setCustomRoutes(suggestion.routes);
    setShowRoutesInput(true);
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 flex items-center justify-center shadow-sm">
            <Sparkles size={20} className="text-slate-950" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">
              AI Project & Specification Maker
            </h2>
            <p className="text-xs text-slate-500">
              Generate full multi-page UIs, routes, and business rules from simple prompts.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowRoutesInput(!showRoutesInput)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            showRoutesInput || customRoutes
              ? "bg-amber-50 border-amber-300 text-amber-900"
              : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Layers size={14} className="text-amber-600" />
          <span>{customRoutes ? "Routes configured" : "Specify Routes"}</span>
        </button>
      </div>

      {/* Routes Customizer Bar (if toggled) */}
      {showRoutesInput && (
        <div className="bg-amber-50/80 border-b border-amber-200 px-6 py-2.5 flex items-center gap-3 text-xs animate-in fade-in">
          <span className="font-semibold text-amber-900 shrink-0">
            Target Routes:
          </span>
          <input
            type="text"
            placeholder="e.g. /login, /home, /chat"
            value={customRoutes}
            onChange={(e) => setCustomRoutes(e.target.value)}
            className="flex-1 px-3 py-1 bg-white border border-amber-300 rounded-lg text-xs font-mono outline-none focus:ring-1 focus:ring-amber-400"
          />
          <span className="text-[11px] text-amber-800/80">
            (Comma-separated; AI will build dedicated pages for each)
          </span>
        </div>
      )}

      {/* Chat Messages / Welcome Empty State */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center max-w-xl mx-auto text-center py-12">
            <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4 shadow-inner">
              <Compass size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              What project do you want to build?
            </h3>
            <p className="text-sm text-slate-500 mb-8 max-w-md">
              Type your idea below. FloJect will structure multiple pages, generate clean UI components, and attach business rules to every section.
            </p>

            <div className="w-full grid grid-cols-1 gap-2.5 text-left">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 block">
                Quick Starters:
              </span>
              {PROMPT_SUGGESTIONS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(item)}
                  className="p-3.5 bg-white border border-slate-200 hover:border-amber-400 rounded-2xl hover:shadow-md transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-xs text-slate-800 group-hover:text-amber-700">
                      {item.title}
                    </span>
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {item.routes}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">{item.prompt}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map(({ text, isUser, time, routes }, i) => (
            <div
              key={i}
              className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`flex flex-col max-w-[75%] p-4 rounded-2xl shadow-sm text-sm ${
                  isUser
                    ? "bg-slate-900 text-white rounded-br-sm"
                    : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm"
                }`}
              >
                {routes && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs text-amber-300 font-mono">
                    <Layers size={12} />
                    <span>Routes: {routes}</span>
                  </div>
                )}
                <p className="leading-relaxed whitespace-pre-wrap">{text}</p>
                <span
                  className={`text-[10px] mt-2 ${
                    isUser ? "text-slate-400 text-right" : "text-slate-400 text-left"
                  }`}
                >
                  {time.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          ))
        )}

        {/* Pending Generator Indicator */}
        {isPending && (
          <div className="flex items-center gap-3 p-4 bg-white border border-amber-200 rounded-2xl shadow-sm max-w-md animate-pulse">
            <Loader2 className="w-5 h-5 text-amber-500 animate-spin shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-slate-800">
                Architecting Multi-Page Project...
              </p>
              <p className="text-slate-500 text-[11px]">
                Designing layouts, connecting routes, and writing business rules.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Input Section */}
      <div className="p-4 bg-white border-t border-slate-200">
        <ChatInput
          listening={listening}
          text={input}
          setText={setInput}
          startListening={startListening}
          stopListening={stopListening}
          onSend={sendMessage}
        />
      </div>
    </div>
  );
};

export default Chat;
