import  {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  generateUpdatedClassName,
  updateComponentInTree,
} from "../../utils/data.helper";

import { tailwindOptions } from "./data/editData";

import Button from "../../components/Button";

import {
  getComponentData,
  updateSingleComponentManually,
} from "../dashboard/api";

import type { ComponentDTO } from "../project/dto/component.dto";
import { useProjectStore } from "../../store/project.store";

const COLOR_HEX: Record<string, string> = {
  "bg-red-500": "#ef4444",
  "bg-blue-500": "#3b82f6",
  "bg-green-500": "#22c55e",
  "bg-yellow-500": "#eab308",
  "bg-purple-500": "#a855f7",
  "bg-pink-500": "#ec4899",
  "bg-orange-500": "#f97316",
  "bg-cyan-500": "#06b6d4",
  "bg-black": "#000000",
  "bg-white": "#ffffff",
  "text-red-500": "#ef4444",
  "text-blue-500": "#3b82f6",
  "text-green-500": "#22c55e",
  "text-yellow-500": "#eab308",
  "text-purple-500": "#a855f7",
  "text-pink-500": "#ec4899",
  "text-orange-500": "#f97316",
  "text-cyan-500": "#06b6d4",
  "text-black": "#000000",
  "text-white": "#ffffff",
};

type Props = {
  projectId: string;
  selectedComponentId: string;
};

const ManualEditSection = ({
  projectId,
  selectedComponentId,
}: Props) => {
  const queryClient = useQueryClient();
  const [selectedClasses, setSelectedClasses] =
    useState<Record<string, string>>({});
const { setProjectQueryData } = useProjectStore()

  const [formData, setFormData] =
    useState<ComponentDTO | null>(null);

  const { data } = useQuery({
    queryKey: [
      "selectedComponent",
      selectedComponentId,
    ],
    queryFn: () =>
      getComponentData(selectedComponentId),

    enabled: Boolean(selectedComponentId),
  });

  /*
    INITIALIZE FORM
  */
  useEffect(() => {
    if (!data?.data) return;

    const component = data.data;

    setFormData(component);

    initializeSelectedClasses(
      component.className || ""
    );
  }, [data?.data]);

  /*
    INITIALIZE ACTIVE TAILWIND BUTTONS
  */
  const initializeSelectedClasses = (
    className: string
  ) => {
    const classList = className.split(" ");

    const selectedMap: Record<string, string> = {};

    Object.entries(tailwindOptions).forEach(
      ([section, values]) => {
        const matched = values.find((item) =>
          classList.includes(item.value)
        );

        if (matched) {
          selectedMap[section] = matched.value;
        }
      }
    );

    setSelectedClasses(selectedMap);
  };

  /*
    UPDATE SELECTED CLASS
  */
 const handleSelect = (
  section: string,
  className: string
) => {
  setSelectedClasses((prev) => {
    const isAlreadySelected =
      prev[section] === className;

    /*
      REMOVE IF SAME BUTTON CLICKED AGAIN
    */
    if (isAlreadySelected) {
      const updated = { ...prev };

      delete updated[section];

      return updated;
    }

    /*
      OTHERWISE REPLACE SECTION VALUE
    */
    return {
      ...prev,
      [section]: className,
    };
  });
};

  /*
    FINAL CLASSNAME
  */
  const finalClassName = useMemo(() => {
    return generateUpdatedClassName({
      existingClassName:
        formData?.className || "",
      selectedClasses,
    });
  }, [selectedClasses, formData]);

  useEffect(()=>{
    if(finalClassName){
         queryClient.setQueryData(
        ["projects", projectId],
        (oldData: any) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            data: {
              ...oldData.data,
              components: updateComponentInTree(
                oldData.data.components,
                selectedComponentId,
                (node) => ({
                    ...node,
                    text:formData?.text,
                    description:formData?.description,
                    rules:formData?.rules,
                    className :finalClassName,
                })
              ),
            },
          };
        }
      );
    }
  },[finalClassName, formData?.text , formData?.description , formData?.rules])

  /*
    SAVE
  */
  const { mutate, isPending } = useMutation({
    mutationKey: ["manual-component-edit"],

    mutationFn: (payload: ComponentDTO) =>
      updateSingleComponentManually(
        projectId,
        selectedComponentId,
        payload
      ),

    onSuccess: (_, variables) => {
      queryClient.setQueryData(
        ["projects", projectId],
        (oldData: any) => {
          if (!oldData) return oldData;
          setProjectQueryData({
            ...oldData,
            data: {
              ...oldData.data,
              components: updateComponentInTree(
                oldData.data.components,
                selectedComponentId,
                (node) => ({
                    ...node,
                  ...variables,
                })
              ),
            },
          })

          return {
            ...oldData,
            data: {
              ...oldData.data,
              components: updateComponentInTree(
                oldData.data.components,
                selectedComponentId,
                (node) => ({
                    ...node,
                  ...variables,
                })
              ),
            },
          };
        }
      );
    },
  });

  const handleSave = () => {
    if (!formData) return;

    mutate({
      ...formData,
      className: finalClassName,
    });
  };

  if (!formData) return null;

  return (
    <div className="bg-white text-xs rounded-2xl p-5 shadow-sm border border-primary">

      <h3 className="text-sm font-semibold mb-6">
        Manual Component Editor
      </h3>

      {/* TEXT */}
      {"text" in formData && (
        <div className="mb-6">
          <label className="text-xs font-medium block mb-2">
            Text
          </label>

          <input
            value={formData.text || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev!,
                text: e.target.value,
              }))
            }
            className="w-full border border-primary-500 rounded-xl p-3 outline-none"
          />
        </div>
      )}

      {/* DESCRIPTION */}
      <div className="mb-6">
        <label className="text-xs font-medium block mb-2">
          Description
        </label>

        <textarea
          value={formData.description || ""}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev!,
              description: e.target.value,
            }))
          }
          rows={4}
          className="w-full border border-primary-500 rounded-xl p-3 outline-none"
        />
      </div>

      {/* RULES */}
      <div className="mb-6">
        <label className="text-xs font-medium block mb-2">
    Rules
  </label>

  <textarea
    value={formData.rules || ""}
    onChange={(e) =>
      setFormData((prev) => ({
        ...prev!,
        rules: e.target.value,
      }))
    }
    rows={5}
    placeholder="Enter component rules..."
    className="w-full border border-primary-500 rounded-xl p-3 outline-none"
  />
      </div>

      {/* TAILWIND */}
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(tailwindOptions).map(
          ([section, values]) => (
            <div key={section}>
              <p className="text-xs font-medium capitalize mb-2">
                {section}
              </p>

              <div className="flex flex-wrap gap-2">
                {values.map((option) => {
                  const isActive = selectedClasses[section] === option.value;
                  const isColor = ["backgroundColor", "textColor"].includes(section);

                  return (
                    <button
                      key={option.value}
                      type="button"
                      title={option.label}
                      onClick={() => handleSelect(section, option.value)}
                      style={
                        isColor
                          ? {
                              backgroundColor:
                                COLOR_HEX[option.value] || "#e2e8f0",
                            }
                          : undefined
                      }
                      className={`
                        cursor-pointer transition-all
                        ${
                          isColor
                            ? "w-6 h-6 rounded-full border border-slate-300 shadow-xs flex items-center justify-center text-[10px] font-bold"
                            : "text-xs px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium"
                        }
                        ${
                          isActive
                            ? isColor
                              ? "ring-2 ring-offset-2 ring-amber-500 scale-110 shadow-sm"
                              : "bg-amber-100 border-amber-400 font-semibold text-amber-950"
                            : ""
                        }
                      `}
                    >
                      {!isColor && option.label}
                      {isColor && section === "textColor" && (
                        <span
                          className={
                            option.value.includes("white") ||
                            option.value.includes("yellow")
                              ? "text-slate-900"
                              : "text-white"
                          }
                        >
                          T
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )
        )}
      </div>

      {/* GENERATED CLASSNAME */}
      <div className="mt-6 border-t border-primary pt-4">
        <p className="text-sm font-medium mb-2">
          Generated ClassName
        </p>

        <div className="border border-primary-500 p-4 rounded-xl text-xs break-all font-mono">
          {finalClassName}
        </div>
      </div>

      {/* SAVE */}
      <div className="flex justify-end mt-6">
        <Button
          onClick={handleSave}
          disabled={isPending}
        >
          {isPending
            ? "Saving..."
            : "Save Manual Changes"}
        </Button>
      </div>
    </div>
  );
};

export default ManualEditSection;