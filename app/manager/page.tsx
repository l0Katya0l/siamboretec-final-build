"use client";

import { useMemo, useRef, useState } from "react";
import {
  formatCurrency,
  type MaterialLineItem,
} from "../lib/pps";
import { usePps } from "../lib/pps-context";

const cardClass = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
const labelClass = "block text-xs font-semibold uppercase tracking-wider text-slate-500";
const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-slate-800";
const primaryButtonClass =
  "rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md";
const secondaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-3 text-sm text-slate-700 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

export default function ManagerPage() {
  const {
    projects,
    materials,
    getProjectMaterialPlan,
    setProjectMaterialPlan,
    addProjectSite,
    updateProjectStatus,
  } = usePps();
  const [materialProjectId, setMaterialProjectId] = useState<string>(projects[0]?.id ?? "");
  const [approvalProjectId, setApprovalProjectId] = useState<string>(projects[0]?.id ?? "");
  const [approvalMessage, setApprovalMessage] = useState<string>("");
  const [siteName, setSiteName] = useState<string>("");
  const [siteLocation, setSiteLocation] = useState<string>("");
  const [siteType, setSiteType] = useState<string>("");
  const [siteMessage, setSiteMessage] = useState<string>("");
  const materialLineCounterRef = useRef(2);

  const selectedMaterialProjectId =
    projects.find((project) => project.id === materialProjectId)?.id ?? projects[0]?.id ?? "";
  const selectedApprovalProjectId =
    projects.find((project) => project.id === approvalProjectId)?.id ?? projects[0]?.id ?? "";
  const materialLineItems: MaterialLineItem[] = getProjectMaterialPlan(selectedMaterialProjectId);

  const materialLineSummaries = useMemo(
    () =>
      materialLineItems.map((lineItem) => {
        const material = materials.find((item) => item.id === lineItem.materialId) ?? null;
        if (!material) {
          return {
            ...lineItem,
            material: { id: "", name: "Unknown Material", basePrice: 0, inventory: 0 },
            lineCost: 0,
            inventoryAfterRequest: 0,
            warning: false,
          };
        }
        const lineCost = material.basePrice * lineItem.quantity;
        const inventoryAfterRequest = material.inventory - lineItem.quantity;
        const remainingInventoryRatio =
          material.inventory > 0 ? inventoryAfterRequest / material.inventory : 0;
        return {
          ...lineItem,
          material,
          lineCost,
          inventoryAfterRequest,
          warning: remainingInventoryRatio < 0.8,
        };
      }),
    [materialLineItems, materials],
  );

  const subtotalMaterialCost = useMemo(
    () => materialLineSummaries.reduce((total, lineItem) => total + lineItem.lineCost, 0),
    [materialLineSummaries],
  );
  const totalBudget = subtotalMaterialCost * 1.15;
  const warningItems = useMemo(
    () => materialLineSummaries.filter((lineItem) => lineItem.warning),
    [materialLineSummaries],
  );

  function handleAddMaterialLineItem() {
    if (!materials.length || !selectedMaterialProjectId) return;
    setProjectMaterialPlan(selectedMaterialProjectId, [
      ...materialLineItems,
      {
        id: `line-${materialLineCounterRef.current++}`,
        materialId: materials[0].id,
        quantity: 1,
      },
    ]);
  }

  function handleRemoveMaterialLineItem(lineItemId: string) {
    if (!selectedMaterialProjectId) return;
    setProjectMaterialPlan(
      selectedMaterialProjectId,
      materialLineItems.length > 1
        ? materialLineItems.filter((lineItem) => lineItem.id !== lineItemId)
        : materialLineItems,
    );
  }

  function handleUpdateMaterialLineItem(
    lineItemId: string,
    field: "materialId" | "quantity",
    value: string | number,
  ) {
    if (!selectedMaterialProjectId) return;
    setProjectMaterialPlan(
      selectedMaterialProjectId,
      materialLineItems.map((lineItem) => {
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

  function handleApprove() {
    const project = projects.find((item) => item.id === selectedApprovalProjectId);
    if (!project || project.status.fieldTest !== "Complete") return;
    updateProjectStatus(selectedApprovalProjectId, "approval", "Approved");
    setApprovalMessage("Report approved successfully.");
  }

  function handleAddSite() {
    setSiteMessage("");
    if (!siteName.trim() || !siteLocation.trim() || !siteType.trim()) {
      setSiteMessage("Please fill in site name, location, and project type.");
      return;
    }
    addProjectSite({
      name: siteName,
      location: siteLocation,
      type: siteType,
    });
    setSiteName("");
    setSiteLocation("");
    setSiteType("");
    setSiteMessage("New site added successfully.");
  }

  const approvalProject = projects.find((project) => project.id === selectedApprovalProjectId) ?? projects[0];
  const canApprove = approvalProject.status.fieldTest === "Complete";
  const materialProject = projects.find((project) => project.id === selectedMaterialProjectId) ?? projects[0];
  const approvedProjects = projects.filter((project) => project.status.approval === "Approved");
  const [reportProjectId, setReportProjectId] = useState<string>("");
  const selectedReportProject =
    approvedProjects.find((project) => project.id === reportProjectId) ?? approvedProjects[0] ?? null;

  function handleDownloadApprovedProjectReport() {
    if (!selectedReportProject) return;
    const report = {
      generatedAt: new Date().toISOString(),
      reportType: "Approved Project Report",
      project: {
        id: selectedReportProject.id,
        name: selectedReportProject.name,
        location: selectedReportProject.location,
        type: selectedReportProject.type,
        status: selectedReportProject.status,
      },
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${selectedReportProject.id}-approved-report.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function handlePrintApprovedProjectReport() {
    if (!selectedReportProject) return;
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;
    const content = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Approved Project Report - ${selectedReportProject.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
            h1 { margin: 0 0 8px; font-size: 24px; }
            h2 { margin: 24px 0 8px; font-size: 18px; }
            p { margin: 4px 0; }
            .muted { color: #475569; }
            .card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; }
          </style>
        </head>
        <body>
          <h1>SiamBoretec PPS</h1>
          <p class="muted">Approved Project Report</p>
          <p class="muted">Generated: ${new Date().toLocaleString("th-TH")}</p>
          <h2>Project Information</h2>
          <div class="card">
            <p><strong>Project ID:</strong> ${selectedReportProject.id}</p>
            <p><strong>Name:</strong> ${selectedReportProject.name}</p>
            <p><strong>Location:</strong> ${selectedReportProject.location}</p>
            <p><strong>Type:</strong> ${selectedReportProject.type}</p>
            <p><strong>Precheck:</strong> ${selectedReportProject.status.precheck}</p>
            <p><strong>Mobilization:</strong> ${selectedReportProject.status.mobilization}</p>
            <p><strong>Field Test:</strong> ${selectedReportProject.status.fieldTest}</p>
            <p><strong>Approval:</strong> ${selectedReportProject.status.approval}</p>
          </div>
        </body>
      </html>
    `;
    printWindow.document.open();
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  return (
    <div className="space-y-6">
      <header className={cardClass}>
        <h1 className="text-2xl font-bold">Manager Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Administrative oversight for procurement and report approvals.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={`${cardClass} lg:col-span-2`}>
          <h2 className="text-lg font-semibold">Project Sites</h2>
          <p className="mt-1 text-sm text-slate-500">Add new sites so future projects are ready across all portals.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <label className={labelClass}>
              Site Name
              <input
                type="text"
                value={siteName}
                onChange={(event) => setSiteName(event.target.value)}
                className={inputClass}
                placeholder="Nakhon Pathom Logistics Yard"
              />
            </label>
            <label className={labelClass}>
              Location
              <input
                type="text"
                value={siteLocation}
                onChange={(event) => setSiteLocation(event.target.value)}
                className={inputClass}
                placeholder="Nakhon Pathom, Thailand"
              />
            </label>
            <label className={labelClass}>
              Project Type
              <input
                type="text"
                value={siteType}
                onChange={(event) => setSiteType(event.target.value)}
                className={inputClass}
                placeholder="Warehouse extension"
              />
            </label>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <button type="button" onClick={handleAddSite} className={primaryButtonClass}>
              Add Site
            </button>
            {siteMessage ? <p className="text-sm text-blue-700">{siteMessage}</p> : null}
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="text-lg font-semibold">Specify Materials</h2>
          <p className="mt-1 text-sm text-slate-500">Status snapshot - Approval: {materialProject.status.approval}</p>
          <p className="mt-1 text-xs text-slate-500">
            Material stock is centrally managed in Storage Management and updated during stock in/out transactions.
          </p>
          <div className="mt-4 space-y-3">
            <label className={labelClass}>
              Project
              <select
                className={inputClass}
                value={selectedMaterialProjectId}
                onChange={(event) => setMaterialProjectId(event.target.value)}
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.id} - {project.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-2">
              {materialLineItems.map((lineItem, index) => (
                <div
                  key={lineItem.id}
                  className="grid items-end gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_140px_auto]"
                >
                  <label className={labelClass}>
                    Material #{index + 1}
                    <select
                      className={inputClass}
                      value={
                        materials.find((material) => material.id === lineItem.materialId)?.id ??
                        materials[0]?.id ??
                        ""
                      }
                      onChange={(event) =>
                        handleUpdateMaterialLineItem(lineItem.id, "materialId", event.target.value)
                      }
                      disabled={!materials.length}
                    >
                      {materials.map((material) => (
                        <option key={material.id} value={material.id}>
                          {material.name} (Unit: {formatCurrency(material.basePrice)})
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
                      disabled={!materials.length}
                      className={inputClass}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveMaterialLineItem(lineItem.id)}
                    disabled={materialLineItems.length === 1}
                    className={secondaryButtonClass}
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

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p>Subtotal Material Cost (SUM(Material Cost * Quantity)): {formatCurrency(subtotalMaterialCost)}</p>
              <p>Total Budget = SUM(Material Cost * Quantity) * 1.15: {formatCurrency(totalBudget)}</p>
            </div>

            {warningItems.length > 0 ? (
              <div className="rounded-md border border-amber-300 bg-amber-100 px-3 py-2 text-sm font-medium text-amber-900">
                <p>Warning Flag: The following materials drop below 80% of inventory after request:</p>
                <ul className="mt-1 list-inside list-disc">
                  {warningItems.map((lineItem) => (
                    <li key={lineItem.id}>
                      {lineItem.material.name} (remaining: {lineItem.inventoryAfterRequest} /{" "}
                      {lineItem.material.inventory})
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="text-lg font-semibold">Approve Report</h2>
          <div className="mt-4 space-y-3">
            <label className={labelClass}>
              Project
              <select
                className={inputClass}
                value={selectedApprovalProjectId}
                onChange={(event) => setApprovalProjectId(event.target.value)}
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.id} - {project.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p>Field Test Status: {approvalProject.status.fieldTest}</p>
              <p>Approval Status: {approvalProject.status.approval}</p>
            </div>

            <button
              type="button"
              onClick={handleApprove}
              disabled={!canApprove}
              className="rounded-lg bg-slate-800 px-4 py-2 text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              Approve
            </button>

            {!canApprove ? (
              <p className="text-sm text-amber-700">
                Approval is disabled until Log Field Test status is Complete.
              </p>
            ) : null}
            {approvalMessage ? <p className="text-sm text-green-700">{approvalMessage}</p> : null}
          </div>
        </section>

        <section className={`${cardClass} lg:col-span-2`}>
          <h2 className="text-lg font-semibold">Approved Project Reports</h2>
          <p className="mt-1 text-sm text-slate-500">
            Print or download reports only for projects approved by the Manager.
          </p>
          {approvedProjects.length === 0 ? (
            <p className="mt-3 text-sm text-amber-700">No approved projects available yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              <label className={labelClass}>
                Approved Project
                <select
                  className={inputClass}
                  value={selectedReportProject?.id ?? ""}
                  onChange={(event) => setReportProjectId(event.target.value)}
                >
                  {approvedProjects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.id} - {project.name}
                    </option>
                  ))}
                </select>
              </label>
              {selectedReportProject ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <p>
                    <span className="font-semibold">Location:</span> {selectedReportProject.location}
                  </p>
                  <p>
                    <span className="font-semibold">Project Type:</span> {selectedReportProject.type}
                  </p>
                  <p>
                    <span className="font-semibold">Status:</span> {selectedReportProject.status.approval}
                  </p>
                </div>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePrintApprovedProjectReport}
                  className={primaryButtonClass}
                >
                  Print Report
                </button>
                <button
                  type="button"
                  onClick={handleDownloadApprovedProjectReport}
                  className={primaryButtonClass}
                >
                  Download Report
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
