import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, LogOut, Plus, BarChart3 } from "lucide-react";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-slate-900 text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-slate-500 text-sm">Manage your organization</p>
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
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Teams</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">0</p>
              </div>
              <Users className="w-10 h-10 text-blue-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">1</p>
              </div>
              <Users className="w-10 h-10 text-green-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Pending Approvals</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">0</p>
              </div>
              <BarChart3 className="w-10 h-10 text-purple-500 opacity-20" />
            </div>
          </div>
        </div>

        <Tabs defaultValue="teams" className="bg-white rounded-lg shadow">
          <TabsList className="border-b border-slate-200 rounded-none bg-transparent p-0">
            <TabsTrigger
              value="teams"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none bg-transparent"
            >
              Teams
            </TabsTrigger>
            <TabsTrigger
              value="employees"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none bg-transparent"
            >
              Employees
            </TabsTrigger>
            <TabsTrigger
              value="invoices"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none bg-transparent"
            >
              Invoices
            </TabsTrigger>
          </TabsList>

          <TabsContent value="teams" className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Teams</h3>
                <p className="text-slate-600 text-sm">Manage your organization teams</p>
              </div>
              <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4" />
                Create Team
              </Button>
            </div>

            <div className="text-center py-12">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No teams yet. Create your first team to get started.</p>
            </div>
          </TabsContent>

          <TabsContent value="employees" className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Employees</h3>
                <p className="text-slate-600 text-sm">Manage organization employees and their assignments</p>
              </div>
              <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4" />
                Add Employee
              </Button>
            </div>

            <div className="text-center py-12">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No employees yet. Add an employee to get started.</p>
            </div>
          </TabsContent>

          <TabsContent value="invoices" className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Invoices</h3>
                <p className="text-slate-600 text-sm">Review and approve pending invoices from your agents</p>
              </div>
            </div>

            <div className="text-center py-12">
              <BarChart3 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No pending invoices.</p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-blue-900 text-sm">
            <strong>Welcome to Admin Dashboard!</strong> You're logged in as <code className="bg-blue-100 px-2 py-1 rounded">{user?.username}</code>.
            Continue in the chat to have us implement team management, employee management, and invoice approval features.
          </p>
        </div>
      </main>
    </div>
  );
}
