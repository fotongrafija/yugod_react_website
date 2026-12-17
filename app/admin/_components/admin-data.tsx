"use client";

import { createContext, useContext } from "react";

type AdminDataValue = { reload: () => Promise<void> };

export const AdminDataContext = createContext<AdminDataValue>({ reload: async () => {} });

export function useAdminData() {
  return useContext(AdminDataContext);
}
