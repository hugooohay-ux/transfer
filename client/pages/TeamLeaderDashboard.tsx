import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, LogOut, Plus, CheckCircle, Clock } from "lucide-react";

export default function TeamLeaderDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-slate-900 text-2xl font-bold">Team Dashboard</h1>
            <p className="text-slate-500 text-sm">Manage your team and approve invoices</p>
          </div>
          <Button
            variant="outline"
            onClick={logout}
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Team Members</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">0</p>
              </div>
              <Users className="w-10 h-10 text-amber-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Pending Invoices</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">0</p>
              </div>
              <Clock className="w-10 h-10 text-orange-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Approved This Month</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">0</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-500 opacity-20" />
            </div>
          </div>
        </div>

        <Tabs defaultValue="agents" className="bg-white rounded-lg shadow">
          <TabsList className="border-b border-slate-200 rounded-none bg-transparent p-0">
            <TabsTrigger
              value="agents"
              className="data-[state=active]:border-b-2 data-[state=active]:border-amber-600 rounded-none bg-transparent"
            >
              Team Agents
            </TabsTrigger>
            <TabsTrigger
              value="invoices"
              className="data-[state=active]:border-b-2 data-[state=active]:border-amber-600 rounded-none bg-transparent"
            >
              Invoice Approvals
            </TabsTrigger>
          </TabsList>

          <TabsContent value="agents" className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Team Members</h3>
                <p className="text-slate-600 text-sm">Agents working under your team</p>
              </div>
              <Button className="gap-2 bg-amber-600 hover:bg-amber-700">
                <Plus className="w-4 h-4" />
                Add Agent
              </Button>
            </div>

            <div className="text-center py-12">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No agents yet. Add your first team member to get started.</p>
            </div>
          </TabsContent>

          <TabsContent value="invoices" className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Invoice Approvals</h3>
                <p className="text-slate-600 text-sm">Review and approve invoices from your team agents</p>
              </div>
            </div>

            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No pending invoices to approve.</p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-lg p-6">
          <p className="text-amber-900 text-sm">
            <strong>Welcome to Team Leader Dashboard!</strong> You're logged in as <code className="bg-amber-100 px-2 py-1 rounded">{user?.username}</code>.
            Continue in the chat to have us implement agent management, invoice approval, and team performance features.
          </p>
        </div>
      </main>
    </div>
  );
}
