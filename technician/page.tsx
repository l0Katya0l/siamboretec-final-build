"use client";

import { useRef, useState } from "react";
import { usePps } from "../lib/pps-context";

type TestTypeConfig = {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
};

type FieldTestLog = {
  id: string;
  projectId: string;
  testType: string;
  value: number;
  unit: string;
  fileName: string;
};

const testTypeOptions: TestTypeConfig[] = [
  {
    id: "sit",
    label: "Seismic Integrity Test (SIT)",
    unit: "m/s",
    min: 3000,
    max: 4000,
  },
  {
    id: "dlt",
    label: "Dynamic Load Test (DLT)",
    unit: "kN",
    min: 600,
    max: 2500,
  },
  {
    id: "slt",
    label: "Static Load Test (SLT)",
    unit: "Tons",
    min: 40,
    max: 250,
  },
];

const cardClass = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
const labelClass = "block text-xs font-semibold uppercase tracking-wider text-slate-500";
const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-slate-800";
const primaryButtonClass =
  "rounded-lg bg-slate-800 px-4 py-2 text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md";

export default function TechnicianPage() {
  const { projects, updateProjectStatus } = usePps();
  const [precheckProjectId, setPrecheckProjectId] = useState<string>(projects[0]?.id ?? "");
  const [precheckMessage, setPrecheckMessage] = useState<string>("");
  const [fieldTestProjectId, setFieldTestProjectId] = useState<string>(projects[0]?.id ?? "");
  const [fieldTestTypeId, setFieldTestTypeId] = useState<string>(testTypeOptions[0].id);
  const [fieldTestValue, setFieldTestValue] = useState<number>(testTypeOptions[0].min);
  const [fieldTestFileName, setFieldTestFileName] = useState<string>("");
  const [fieldTestMessage, setFieldTestMessage] = useState<string>("");
  const [fieldTestLogs, setFieldTestLogs] = useState<FieldTestLog[]>([]);
  const fieldTestLogCounterRef = useRef(1);

  const selectedPrecheckProjectId =
    projects.find((project) => project.id === precheckProjectId)?.id ?? projects[0]?.id ?? "";
  const selectedFieldTestProjectId =
    projects.find((project) => project.id === fieldTestProjectId)?.id ?? projects[0]?.id ?? "";
  const selectedTestType =
    testTypeOptions.find((testType) => testType.id === fieldTestTypeId) ?? testTypeOptions[0];

  function handleSavePrecheck() {
    updateProjectStatus(selectedPrecheckProjectId, "precheck", "Saved");
    setPrecheckMessage("Precheck order saved successfully. Status is now Saved.");
  }

  function handleSaveFieldTest() {
    setFieldTestMessage("");
    if (fieldTestValue < selectedTestType.min || fieldTestValue > selectedTestType.max) {
      alert("Field test value is out of engineering range. Please correct it.");
      setFieldTestMessage(
        `Cannot save: ${selectedTestType.label} must be between ${selectedTestType.min} and ${selectedTestType.max} ${selectedTestType.unit}.`,
      );
      return;
    }

    if (!fieldTestFileName) {
      setFieldTestMessage("Cannot save: upload a file/photo first.");
      return;
    }

    updateProjectStatus(selectedFieldTestProjectId, "fieldTest", "Complete");
    setFieldTestMessage("Field test log saved. Status marked as Complete.");
    setFieldTestLogs((prev) => [
      {
        id: `test-log-${fieldTestLogCounterRef.current++}`,
        projectId: selectedFieldTestProjectId,
        testType: selectedTestType.label,
        value: fieldTestValue,
        unit: selectedTestType.unit,
        fileName: fieldTestFileName,
      },
      ...prev,
    ]);
    setFieldTestFileName("");
  }

  return (
    <div className="space-y-6">
      <header className={cardClass}>
        <h1 className="text-2xl font-bold">Technician Portal</h1>
        <p className="mt-1 text-sm text-slate-500">Field-level data entry for precheck and test evidence.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={cardClass}>
          <h2 className="text-lg font-semibold">1) Precheck Initiation</h2>
          <div className="mt-4 space-y-3">
            <label className={labelClass}>
              Project Database Selection
              <select
                className={inputClass}
                value={selectedPrecheckProjectId}
                onChange={(event) => setPrecheckProjectId(event.target.value)}
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.id} - {project.name}
                  </option>
                ))}
              </select>
            </label>
            {projects
              .filter((project) => project.id === selectedPrecheckProjectId)
              .map((project) => (
                <div key={project.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <p>Location: {project.location}</p>
                  <p>Project ID: {project.id}</p>
                  <p>Current Status: {project.status.precheck}</p>
                </div>
              ))}
            <button type="button" onClick={handleSavePrecheck} className={primaryButtonClass}>
              Save Precheck Order
            </button>
            {precheckMessage ? <p className="text-sm text-green-700">{precheckMessage}</p> : null}
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="text-lg font-semibold">2) Log Field Test</h2>
          <div className="mt-4 space-y-3">
            <label className={labelClass}>
              Project
              <select
                className={inputClass}
                value={selectedFieldTestProjectId}
                onChange={(event) => setFieldTestProjectId(event.target.value)}
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.id} - {project.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Engineering Measurement</p>
              <div className="mt-2 grid gap-3 md:grid-cols-3">
                <label className={labelClass}>
                  Test Type
                  <select
                    className={inputClass}
                    value={selectedTestType.id}
                    onChange={(event) => {
                      const nextType =
                        testTypeOptions.find((testType) => testType.id === event.target.value) ??
                        testTypeOptions[0];
                      setFieldTestTypeId(nextType.id);
                      setFieldTestValue(nextType.min);
                    }}
                  >
                    {testTypeOptions.map((testType) => (
                      <option key={testType.id} value={testType.id}>
                        {testType.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  Measurement Value
                  <input
                    type="number"
                    value={fieldTestValue}
                    onChange={(event) => setFieldTestValue(Number(event.target.value))}
                    min={selectedTestType.min}
                    max={selectedTestType.max}
                    className={inputClass}
                  />
                  <span className="mt-1 block text-xs text-slate-500">
                    Valid range: {selectedTestType.min} - {selectedTestType.max}
                  </span>
                </label>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Unit</p>
                  <p className="mt-1 text-base font-semibold">{selectedTestType.unit}</p>
                </div>
              </div>
            </div>
            <label className={labelClass}>
              Upload Test File/Photo (required)
              <input
                type="file"
                className={inputClass}
                onChange={(event) => setFieldTestFileName(event.target.files?.[0]?.name ?? "")}
              />
            </label>
            {fieldTestFileName ? <p className="text-sm text-slate-600">Attached: {fieldTestFileName}</p> : null}
            <button type="button" onClick={handleSaveFieldTest} className={primaryButtonClass}>
              Save Field Test Log
            </button>
            {fieldTestMessage ? <p className="text-sm text-blue-700">{fieldTestMessage}</p> : null}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-semibold">Completed Log History</h3>
              {fieldTestLogs.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No logs saved yet.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {fieldTestLogs.map((log) => (
                    <li key={log.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
                      <p className="font-medium">{log.testType}</p>
                      <p>
                        Project: {log.projectId} | Value: {log.value} {log.unit}
                      </p>
                      <p className="text-slate-500">Attachment: {log.fileName}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
