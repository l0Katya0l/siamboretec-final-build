"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  initialMaterials,
  initialProjects,
  type Material,
  type MaterialLineItem,
  type Project,
  type ProjectStatus,
} from "./pps";

type PpsContextValue = {
  projects: Project[];
  materials: Material[];
  getProjectMaterialPlan: (projectId: string) => MaterialLineItem[];
  setProjectMaterialPlan: (projectId: string, lineItems: MaterialLineItem[]) => void;
  addProjectSite: (input: { name: string; location: string; type: string }) => void;
  updateProjectStatus: <K extends keyof ProjectStatus>(
    projectId: string,
    key: K,
    value: ProjectStatus[K],
  ) => void;
};

const PpsContext = createContext<PpsContextValue | null>(null);

function buildDefaultLineItems(materialId: string): MaterialLineItem[] {
  return [{ id: `line-${Date.now()}`, materialId, quantity: 1 }];
}

export function PpsProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [materials] = useState<Material[]>(initialMaterials);
  const [projectMaterialPlans, setProjectMaterialPlans] = useState<Record<string, MaterialLineItem[]>>(() => {
    const defaultMaterialId = initialMaterials[0]?.id ?? "";
    return initialProjects.reduce<Record<string, MaterialLineItem[]>>((acc, project) => {
      acc[project.id] = buildDefaultLineItems(defaultMaterialId);
      return acc;
    }, {});
  });

  const getProjectMaterialPlan = useCallback(
    (projectId: string) => {
      const defaultMaterialId = materials[0]?.id ?? "";
      return projectMaterialPlans[projectId] ?? buildDefaultLineItems(defaultMaterialId);
    },
    [materials, projectMaterialPlans],
  );

  const setProjectMaterialPlan = useCallback((projectId: string, lineItems: MaterialLineItem[]) => {
    setProjectMaterialPlans((prev) => ({
      ...prev,
      [projectId]: lineItems.length ? lineItems : buildDefaultLineItems(initialMaterials[0]?.id ?? ""),
    }));
  }, []);

  const addProjectSite = useCallback((input: { name: string; location: string; type: string }) => {
    const nextNumber =
      projects.reduce((max, project) => {
        const parsed = Number(project.id.replace("PRJ-", ""));
        return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
      }, 0) + 1;

    const nextProject: Project = {
      id: `PRJ-${String(nextNumber).padStart(3, "0")}`,
      name: input.name.trim(),
      location: input.location.trim(),
      type: input.type.trim(),
      status: {
        precheck: "Draft",
        mobilization: "Pending",
        fieldTest: "Pending",
        approval: "Pending",
      },
    };

    setProjects((prev) => [...prev, nextProject]);
    setProjectMaterialPlans((prev) => ({
      ...prev,
      [nextProject.id]: buildDefaultLineItems(initialMaterials[0]?.id ?? ""),
    }));
  }, [projects]);

  const updateProjectStatus = useCallback(<K extends keyof ProjectStatus>(
    projectId: string,
    key: K,
    value: ProjectStatus[K],
  ) => {
    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId
          ? {
              ...project,
              status: {
                ...project.status,
                [key]: value,
              },
            }
          : project,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      projects,
      materials,
      getProjectMaterialPlan,
      setProjectMaterialPlan,
      addProjectSite,
      updateProjectStatus,
    }),
    [
      projects,
      materials,
      getProjectMaterialPlan,
      setProjectMaterialPlan,
      addProjectSite,
      updateProjectStatus,
    ],
  );

  return <PpsContext.Provider value={value}>{children}</PpsContext.Provider>;
}

export function usePps() {
  const value = useContext(PpsContext);
  if (!value) {
    throw new Error("usePps must be used within PpsProvider");
  }
  return value;
}
