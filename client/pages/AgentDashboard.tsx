import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Plus, LogOut, FileText, Clock, DollarSign } from "lucide-react";

export default function AgentDashboard() {
  const { user, logout } = useAuth();

  // Mock customer data - will be replaced with real data
  const customers = [
    {
      id: "1",
      name: "John Smith Plumbing",
      address: "123 Main St, Springfield, IL",
      phone: "(555) 123-4567",
      email: "john@smithplumbing.com",
      hourlyRate: 75,
    },
    {
      id: "2",
      name: "ABC Construction",
      address: "456 Oak Ave, Springfield, IL",
      phone: "(555) 234-5678",
      email: "info@abcconstruction.com",
      hourlyRate: 85,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-slate-900 text-2xl font-bold">My Customers</h1>
            <p className="text-slate-500 text-sm">Manage customer accounts and create invoices</p>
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
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Customers</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{customers.length}</p>
              </div>
              <DollarSign className="w-10 h-10 text-indigo-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Hours This Month</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">0</p>
              </div>
              <Clock className="w-10 h-10 text-blue-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Pending Invoices</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">0</p>
              </div>
              <FileText className="w-10 h-10 text-green-500 opacity-20" />
            </div>
          </div>
        </div>

        <div className="mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Customer Cards</h2>
            <p className="text-slate-600">Select a customer to create an invoice</p>
          </div>
          <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4" />
            Add Customer
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map((customer) => (
            <div
              key={customer.id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-slate-200"
            >
              <h3 className="font-bold text-lg text-slate-900 mb-1">{customer.name}</h3>
              <p className="text-slate-500 text-sm mb-4">Customer Card</p>

              <div className="space-y-3 text-sm mb-6">
                <div>
                  <p className="text-slate-600 font-medium">Address</p>
                  <p className="text-slate-900">{customer.address}</p>
                </div>
                <div>
                  <p className="text-slate-600 font-medium">Phone</p>
                  <p className="text-slate-900">{customer.phone}</p>
                </div>
                <div>
                  <p className="text-slate-600 font-medium">Email</p>
                  <p className="text-slate-900">{customer.email}</p>
                </div>
                <div className="pt-3 border-t border-slate-200">
                  <p className="text-slate-600 font-medium">Hourly Rate</p>
                  <p className="text-lg font-bold text-indigo-600">${customer.hourlyRate}/hour</p>
                </div>
              </div>

              <Button className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700">
                <FileText className="w-4 h-4" />
                Create Invoice
              </Button>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-indigo-50 border border-indigo-200 rounded-lg p-6">
          <p className="text-indigo-900 text-sm">
            <strong>Welcome, {user?.username}!</strong> This is your agent dashboard.
            Continue in the chat to have us implement customer management, invoice creation, and tracking features.
          </p>
        </div>
      </main>
    </div>
  );
}
