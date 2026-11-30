import { useState } from "react";
import type { ComponentDTO } from "../dto/component.dto";
import { useProjectStore } from "../../../store/project.store";
import HoverTools from "../../../components/HoverTools";
import DeleteConfirmModal from "./DeleteConfirmModal";

const VOID_ELEMENTS = ["input", "img", "br", "hr", "meta", "link","textarea"];

const RenderComponent = ({
  type,
  className,
  children,
  text,
  id,
  description,
  conditions = [],
  style,
}: ComponentDTO) => {
  const Tag = type as any;
  const {
    conditions: projectConditions,
    selectedComponentId,
    setSelectedComponentId,
    aiUpdateComponentData,
  } = useProjectStore();

  const [isHovered, setIsHovered] = useState(false);
  const [hoverRect, setHoverRect] = useState<DOMRect | null>(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  // ✅ HIDDEN
  const isHidden = projectConditions.some(
    (c) =>
      conditions.find((cond) => cond.conditionId === c.conditionId) &&
      c.active &&
      c.action === "HIDDEN"
  );

  if (isHidden) return null;

  // ✅ DISABLED
  const isDisabled = projectConditions.some(
    (c) =>
      conditions.find((cond) => cond.conditionId === c.conditionId) &&
      c.active &&
      c.action === "DISABLED"
  );

  const isSelected = selectedComponentId === id;

  const commonProps = {
    "data-id": id,
    ...(Tag === "button" ? { type: "button" } : {}),
    onClick: (e: any) => {
      e.stopPropagation();
      setSelectedComponentId(id);
    },
    style,
    onMouseOver: (e: any) => {
      e.stopPropagation();
      setIsHovered(true);
      const rect = e.currentTarget.getBoundingClientRect();
      setHoverRect(rect);
    },
    onMouseOut: (e: any) => {
      e.stopPropagation();
      setIsHovered(false);
    },
    className: `${className} ${
      isHovered ? "relative outline outline-1 outline-blue-500" : ""
    } ${isSelected ? "ring-2 ring-amber-500 shadow-md" : ""}`,
    title: description,
    disabled: isDisabled,
  };

  const handleToolClick = (
    button: "edit" | "editWithAI" | "delete" | "close" | "rules" | "description"
  ) => {
    switch (button) {
      case "edit":
        setSelectedComponentId(id);
        break;

      case "delete":
        setOpenDeleteConfirm(true);
        break;

      case "close":
        setSelectedComponentId(null);
        break;

      default:
        break;
    }
  };
  return (
    <>
      {VOID_ELEMENTS.includes(type) ? (
        <Tag {...commonProps} />
      ) : (
        <Tag {...commonProps}>
          {text}
          {children?.map((child) => (
            <RenderComponent key={child.id} {...child} />
          ))}
        </Tag>
      )}
      {!aiUpdateComponentData && selectedComponentId === id && hoverRect && (
        <HoverTools
       
          style={{
            position: "fixed",
            top: hoverRect.top - 25,
            left: hoverRect.left,
            zIndex: 9999,
          }}
          onEdit={() => {handleToolClick("edit")}}
          onDelete={() => {handleToolClick("delete")}}
          // onEditWithAI={() => {handleToolClick("editWithAI")}}
          onClose={() => {
            handleToolClick("close");
          }}
          // onRules={() => handleToolClick("rules")}
          // onDescription={() => handleToolClick("description")}
        />
      )}
       {/* <Rules open={openRules} onClose={() => setOpenRules(false)} rules={rules||""} componentId={id} />
       
        <Description
          open={openDescription}
          onClose={() => setOpenDescription(false)}
          description={description||""}
          componentId={id}
        /> */}
        <DeleteConfirmModal open={openDeleteConfirm} onClose={()=>{
          setOpenDeleteConfirm(false)
        }} componentId={id}/>

        {/* <AIEditModal open={openAIEdit} onClose={()=>{
          setOpenAIEdit(false)
        }}
        componentId={id}
        /> */}
      
    </>
  );
};

export default RenderComponent;
