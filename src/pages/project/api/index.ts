import axiosInstance from "../../../apis/axios";
import type { ComponentDTO } from "../dto/component.dto";

export const getProject = async (id: string): Promise<{ data: { components: ComponentDTO[] } }> => {
  return await axiosInstance.get(`/project/${id}`);
};

export const getProjects = async () => {
  
  return await axiosInstance.get("/project");
};

export const editDescription = async(componentId:string, description:string)=>{
  return await axiosInstance.patch(`/project/description/${componentId}`,{description})
}

export const deleteDescription = async(componentId:string, )=>{
  return await axiosInstance.delete(`/project/description/${componentId}`)
}

export const editRules = async(componentId:string, rule:string)=>{
  return await axiosInstance.patch(`/project/rules/${componentId}`,{rule})
}

export const deleteRules = async(componentId:string )=>{
  return await axiosInstance.delete(`/project/rules/${componentId}`)
}

export const deleteComponent = async (componentId:string)=>{
  return await axiosInstance.delete(`/project/component/${componentId}`)
}

export const addProjectPage = async (
  projectId: string,
  data: { name: string; route: string; description?: string; rules?: string }
) => {
  return await axiosInstance.post(`/project/${projectId}/page`, data);
};

export const updateProjectPage = async (
  pageId: string,
  data: { name?: string; route?: string; description?: string; rules?: string }
) => {
  return await axiosInstance.patch(`/project/page/${pageId}`, data);
};

export const deleteProjectPage = async (pageId: string) => {
  return await axiosInstance.delete(`/project/page/${pageId}`);
};
