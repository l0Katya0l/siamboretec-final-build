export type ProjectStatus = {
  precheck: "Draft" | "Saved";
  mobilization: "Pending" | "Scheduled";
  fieldTest: "Pending" | "Complete";
  approval: "Pending" | "Approved";
};

export type Project = {
  id: string;
  name: string;
  location: string;
  type: string;
  status: ProjectStatus;
};

export type Material = {
  id: string;
  name: string;
  basePrice: number;
  inventory: number;
};

export type MaterialMovementType = "in" | "out";

export type MaterialMovement = {
  id: string;
  materialId: string;
  projectId: string | null;
  type: MaterialMovementType;
  quantity: number;
  note: string;
  createdAt: string;
};

export type MaterialLineItem = {
  id: string;
  materialId: string;
  quantity: number;
};

export const initialProjects: Project[] = [
  {
    id: "PRJ-001",
    name: "Lak Si One-Story Commercial Structure",
    location: "Lak Si, Bangkok",
    type: "Single-story commercial structure",
    status: {
      precheck: "Draft",
      mobilization: "Pending",
      fieldTest: "Pending",
      approval: "Pending",
    },
  },
  {
    id: "PRJ-002",
    name: "Bang Kapi Residential Building",
    location: "Bang Kapi, Bangkok",
    type: "Residential building",
    status: {
      precheck: "Draft",
      mobilization: "Pending",
      fieldTest: "Pending",
      approval: "Pending",
    },
  },
];

export const initialMaterials: Material[] = [
  // Mock pricing aligned to Thai-market style estimates (THB)
  { id: "MAT-001", name: "Ready-Mix Concrete", basePrice: 2350, inventory: 1200 },
  { id: "MAT-002", name: "Steel Rebar 16mm", basePrice: 285, inventory: 5400 },
  { id: "MAT-003", name: "Bentonite Slurry", basePrice: 7800, inventory: 180 },
  { id: "MAT-004", name: "Terracotta Brick", basePrice: 18, inventory: 24000 },
  { id: "MAT-005", name: "Rustic Sandstone Veneer", basePrice: 1450, inventory: 850 },
  { id: "MAT-006", name: "Timber Decking Board", basePrice: 620, inventory: 1600 },
];

export const engineeringRange = {
  min: 10,
  max: 100,
};

export function toDateOnly(input: string): Date {
  const [year, month, day] = input.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addBusinessDays(start: Date, days: number): Date {
  const result = new Date(start);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }
  return result;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 2,
  }).format(value);
}
