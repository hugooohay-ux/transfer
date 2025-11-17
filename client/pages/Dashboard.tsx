import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@shared/types";
import DeveloperDashboard from "./DeveloperDashboard";
import AdminDashboard from "./AdminDashboard";
import TeamLeaderDashboard from "./TeamLeaderDashboard";
import AgentDashboard from "./AgentDashboard";

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  switch (user.role) {
    case UserRole.DEVELOPER:
      return <DeveloperDashboard />;
    case UserRole.ADMIN:
      return <AdminDashboard />;
    case UserRole.TEAM_LEADER:
      return <TeamLeaderDashboard />;
    case UserRole.AGENT:
      return <AgentDashboard />;
    default:
      return <div>Unknown role</div>;
  }
}
