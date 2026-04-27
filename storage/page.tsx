"use client";

import { useMemo, useState } from "react";
import { usePps } from "../lib/pps-context";

const cardClass = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
const labelClass = "block text-xs font-semibold uppercase tracking-wider text-slate-500";
const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-slate-800";
const primaryButtonClass =
  "rounded-lg bg-slate-800 px-4 py-2 text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md";

export default function StoragePage() {
  const { materials, projects, materialMovements, adjustMaterialInventory } = usePps();
  const [materialId, setMaterialId] = useState<string>(materials[0]?.id ?? "");
  const [movementType, setMovementType] = useState<"in" | "out">("in");
  const [quantity, setQuantity] = useState<number>(1);
  const [projectId, setProjectId] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const selectedMaterial = useMemo(
    () => materials.find((material) => material.id === materialId) ?? materials[0] ?? null,
    [materialId, materials],
  );
  const lowStockMaterials = useMemo(
    () => materials.filter((material) => material.inventory < 100),
    [materials],
  );

  function handleSubmitMovement() {
    if (!selectedMaterial) return;
    const result = adjustMaterialInventory({
      materialId: selectedMaterial.id,
      type: movementType,
      quantity,
      projectId: projectId || null,
      note,
    });
    setMessage(result.message);
    if (!result.ok) return;
    setQuantity(1);
    setNote("");
    setProjectId("");
  }

  function handleDownloadHistory() {
    if (materialMovements.length === 0) return;
    const rows = materialMovements.map((movement) => {
      const movementMaterial = materials.find((material) => material.id === movement.materialId);
      const movementProject = projects.find((project) => project.id === movement.projectId);
      return {
        id: movement.id,
        createdAt: movement.createdAt,
        movementType: movement.type,
        quantity: movement.quantity,
        materialId: movement.materialId,
        materialName: movementMaterial?.name ?? "Unknown Material",
        projectId: movement.projectId ?? "",
        projectName: movementProject?.name ?? "",
        note: movement.note,
      };
    });
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `material-movement-history-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <header className={cardClass}>
        <h1 className="text-2xl font-bold">Material Storage Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Central material source of truth for all portals, with stock-in/out transactions and live inventory visibility.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={cardClass}>
          <h2 className="text-lg font-semibold">Register Stock Movement</h2>
          <div className="mt-4 space-y-3">
            <label className={labelClass}>
              Material
              <select
                className={inputClass}
                value={selectedMaterial?.id ?? ""}
                onChange={(event) => setMaterialId(event.target.value)}
              >
                {materials.map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.id} - {material.name} (In stock: {material.inventory})
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Transaction Type
              <select
                className={inputClass}
                value={movementType}
                onChange={(event) => setMovementType(event.target.value as "in" | "out")}
              >
                <option value="in">Stock In</option>
                <option value="out">Stock Out</option>
              </select>
            </label>
            <label className={labelClass}>
              Quantity
              <input
                type="number"
                min={1}
                className={inputClass}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
              />
            </label>
            <label className={labelClass}>
              Related Project (optional)
              <select
                className={inputClass}
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
              >
                <option value="">No project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.id} - {project.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Note (optional)
              <input
                type="text"
                className={inputClass}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Damaged stock replacement / site issue"
              />
            </label>
            <button type="button" className={primaryButtonClass} onClick={handleSubmitMovement}>
              Save Movement
            </button>
            {message ? <p className="text-sm text-blue-700">{message}</p> : null}
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="text-lg font-semibold">Inventory Snapshot</h2>
          <div className="mt-4 space-y-2">
            {materials.map((material) => (
              <article
                key={material.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
              >
                <p className="font-medium">
                  {material.id} - {material.name}
                </p>
                <p>Stock on hand: {material.inventory}</p>
              </article>
            ))}
          </div>
          {lowStockMaterials.length > 0 ? (
            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-100 p-3 text-sm text-amber-900">
              <p className="font-semibold">Low Stock Alert (&lt; 100 units)</p>
              <ul className="mt-1 list-inside list-disc">
                {lowStockMaterials.map((material) => (
                  <li key={material.id}>
                    {material.name}: {material.inventory}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-4 text-sm text-green-700">All materials are above low-stock threshold.</p>
          )}
        </section>
      </div>

      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Movement History</h2>
          <button
            type="button"
            onClick={handleDownloadHistory}
            disabled={materialMovements.length === 0}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Download History
          </button>
        </div>
        {materialMovements.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No stock movements have been recorded yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {materialMovements.map((movement) => {
              const movementMaterial = materials.find((material) => material.id === movement.materialId);
              return (
                <li key={movement.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
                  <p className="font-medium">
                    {movement.type === "in" ? "Stock In" : "Stock Out"} - {movementMaterial?.name ?? movement.materialId}
                  </p>
                  <p>
                    Qty: {movement.quantity}
                    {movement.projectId ? ` | Project: ${movement.projectId}` : ""}
                  </p>
                  <p className="text-slate-500">
                    {new Date(movement.createdAt).toLocaleString("th-TH")}
                    {movement.note ? ` | Note: ${movement.note}` : ""}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
