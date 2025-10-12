import { redirectToRoleDashboard } from "@/lib/auth";

export default async function DashboardRedirect() {
  await redirectToRoleDashboard();
  return null;
}
