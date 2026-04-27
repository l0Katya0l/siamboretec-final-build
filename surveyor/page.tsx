"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  addBusinessDays,
  toDateOnly,
} from "../lib/pps";
import { usePps } from "../lib/pps-context";

const cardClass = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
const labelClass = "block text-xs font-semibold uppercase tracking-wider text-slate-500";
const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-slate-800";
const primaryButtonClass =
  "rounded-lg bg-slate-800 px-4 py-2 text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md";

export default function SurveyorPage() {
  const {
    projects,
    materials,
    getProjectMaterialPlan,
    setProjectMaterialPlan,
    adjustMaterialInventory,
    updateProjectStatus,
  } = usePps();
  const [mobilizationProjectId, setMobilizationProjectId] = useState<string>(projects[0]?.id ?? "");
  const [mobilizationDate, setMobilizationDate] = useState<string>("");
  const [includeMapLocation, setIncludeMapLocation] = useState<boolean>(false);
  const selectedProjectId =
    projects.find((project) => project.id === mobilizationProjectId)?.id ?? projects[0]?.id ?? "";
  const mobilizationLineItems = getProjectMaterialPlan(selectedProjectId);

  const [latitude, setLatitude] = useState<string>("");
  const [longitude, setLongitude] = useState<string>("");
  const [mobilizationMessage, setMobilizationMessage] = useState<string>("");
  const materialLineCounterRef = useRef(2);

  const minBookingDate = useMemo(() => {
    const thresholdDate = addBusinessDays(new Date(), 3);
    return thresholdDate.toISOString().slice(0, 10);
  }, []);

  function handleScheduleMobilization() {
    setMobilizationMessage("");
    if (selectedProject.status.mobilization === "Scheduled") {
      setMobilizationMessage("Mobilization is already scheduled. Stock has already been issued for this project.");
      return;
    }

    if (!mobilizationDate) {
      setMobilizationMessage("Please select a booking date.");
      return;
    }

    const chosenDate = toDateOnly(mobilizationDate);
    const thresholdDate = toDateOnly(minBookingDate);
    if (chosenDate < thresholdDate) {
      setMobilizationMessage("Booking date must be at least 3 business days in the future.");
      return;
    }

    if (includeMapLocation && (!latitude.trim() || !longitude.trim())) {
      setMobilizationMessage("If map location is enabled, both latitude and longitude are required.");
      return;
    }

    const requestedByMaterial = mobilizationLineItems.reduce<Record<string, number>>((acc, lineItem) => {
      const materialId = lineItem.materialId || materials[0]?.id || "";
      if (!materialId) return acc;
      acc[materialId] = (acc[materialId] ?? 0) + lineItem.quantity;
      return acc;
    }, {});

    const insufficientMaterial = Object.entries(requestedByMaterial).find(([materialId, requestedQty]) => {
      const selected = materials.find((item) => item.id === materialId);
      return !selected || selected.inventory < requestedQty;
    });

    if (insufficientMaterial) {
      const [materialId, requestedQty] = insufficientMaterial;
      const materialName = materials.find((item) => item.id === materialId)?.name ?? "Unknown Material";
      setMobilizationMessage(
        `Materials DB check failed: insufficient inventory for ${materialName} (requested ${requestedQty}).`,
      );
      return;
    }

    for (const [materialId, requestedQty] of Object.entries(requestedByMaterial)) {
      const movementResult = adjustMaterialInventory({
        materialId,
        type: "out",
        quantity: requestedQty,
        projectId: selectedProjectId,
        note: "Issued via Surveyor mobilization confirmation",
      });
      if (!movementResult.ok) {
        const materialName = materials.find((item) => item.id === materialId)?.name ?? materialId;
        setMobilizationMessage(`Cannot issue ${materialName}: ${movementResult.message}`);
        return;
      }
    }

    updateProjectStatus(selectedProjectId, "mobilization", "Scheduled");
    setMobilizationMessage("Mobilization confirmed and scheduled. Materials were issued from central storage.");
  }

  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? projects[0];

  function handleAddMaterialLineItem() {
    if (!materials.length || !selectedProjectId) return;
    setProjectMaterialPlan(selectedProjectId, [
      ...mobilizationLineItems,
      {
        id: `mob-line-${materialLineCounterRef.current++}`,
        materialId: materials[0].id,
        quantity: 1,
      },
    ]);
  }

  function handleRemoveMaterialLineItem(lineItemId: string) {
    if (!selectedProjectId) return;
    setProjectMaterialPlan(
      selectedProjectId,
      mobilizationLineItems.length > 1
        ? mobilizationLineItems.filter((lineItem) => lineItem.id !== lineItemId)
        : mobilizationLineItems,
    );
  }

  function handleUpdateMaterialLineItem(
    lineItemId: string,
    field: "materialId" | "quantity",
    value: string | number,
  ) {
    if (!selectedProjectId) return;
    setProjectMaterialPlan(
      selectedProjectId,
      mobilizationLineItems.map((lineItem) => {
        if (lineItem.id !== lineItemId) return lineItem;
        if (field === "materialId") return { ...lineItem, materialId: String(value) };
        const nextQuantity = Number(value);
        return {
          ...lineItem,
          quantity: Number.isFinite(nextQuantity) && nextQuantity > 0 ? nextQuantity : 1,
        };
      }),
    );
  }

  return (
    <div className="space-y-6">
      <header className={cardClass}>
        <h1 className="text-2xl font-bold">Surveyor Portal</h1>
        <p className="mt-1 text-sm text-slate-500">Scheduling, coordinate checks, and mobilization logistics.</p>
      </header>

      <section className={cardClass}>
        <h2 className="text-lg font-semibold">Plan Mobilization</h2>
        <p className="mt-1 text-sm text-slate-500">Current mobilization status: {selectedProject.status.mobilization}</p>
        <div className="mt-4 space-y-3">
          <label className={labelClass}>
            Project
            <select
              className={inputClass}
              value={selectedProjectId}
              onChange={(event) => setMobilizationProjectId(event.target.value)}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.id} - {project.name}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Booking Date (min: {minBookingDate})
            <input
              type="date"
              value={mobilizationDate}
              onChange={(event) => setMobilizationDate(event.target.value)}
              className={inputClass}
            />
          </label>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={includeMapLocation}
                onChange={(event) => setIncludeMapLocation(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800"
              />
              Add map location (optional)
            </label>
            {includeMapLocation ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Latitude
                  <input
                    type="number"
                    step="any"
                    value={latitude}
                    onChange={(event) => setLatitude(event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Longitude
                  <input
                    type="number"
                    step="any"
                    value={longitude}
                    onChange={(event) => setLongitude(event.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
            ) : null}
          </div>
          <div className="space-y-2">
            {mobilizationLineItems.map((lineItem, index) => (
              <div
                key={lineItem.id}
                className="grid items-end gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_160px_auto]"
              >
                <label className={labelClass}>
                  Material #{index + 1}
                  <select
                    className={inputClass}
                    value={materials.find((material) => material.id === lineItem.materialId)?.id ?? materials[0]?.id ?? ""}
                    onChange={(event) =>
                      handleUpdateMaterialLineItem(lineItem.id, "materialId", event.target.value)
                    }
                    disabled={!materials.length}
                  >
                    {materials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.name} (Stock: {material.inventory})
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  Quantity
                  <input
                    type="number"
                    min={1}
                    value={lineItem.quantity}
                    onChange={(event) =>
                      handleUpdateMaterialLineItem(lineItem.id, "quantity", Number(event.target.value))
                    }
                    className={inputClass}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => handleRemoveMaterialLineItem(lineItem.id)}
                  disabled={mobilizationLineItems.length === 1}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-3 text-sm text-slate-700 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleAddMaterialLineItem}
            disabled={!materials.length}
            className="w-full rounded-lg bg-slate-800 px-4 py-2 font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md"
          >
            Add Material
          </button>
          <button type="button" onClick={handleScheduleMobilization} className={primaryButtonClass}>
            Confirm Mobilization
          </button>
          {mobilizationMessage ? <p className="text-sm text-blue-700">{mobilizationMessage}</p> : null}
        </div>
      </section>
    </div>
  );
}
