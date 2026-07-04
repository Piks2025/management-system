/**
 * Placeholder data for the Staff panel. There's no Technician backend
 * entity yet, so names/emails are mocked (see StaffPanel.tsx for the
 * real part: active-job counts computed from live job-card data).
 */
export interface MockTechnician {
  name: string;
  email: string;
}

export const mockTechnicians: MockTechnician[] = [
  { name: "Mike Johnson", email: "mike.johnson@mrcruiserzim.com" },
  { name: "Tom Davis", email: "tom.davis@mrcruiserzim.com" },
];
