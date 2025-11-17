import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RegistrationKey, KeyStatus } from "@shared/types";

export default function DeveloperDashboard() {
  const { user, logout } = useAuth();
  const [keys, setKeys] = useState<RegistrationKey[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Form state
  const [assignedName, setAssignedName] = useState("");
  const [contact, setContact] = useState({ email: "", phone: "" });
  const [isTemporary, setIsTemporary] = useState(false);
  const [validDays, setValidDays] = useState("7");

  const fetchKeys = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/keys", {
        headers: {
          "x-user": JSON.stringify(user),
        },
      });
      const data = await response.json();
      setKeys(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/generate-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user": JSON.stringify(user),
        },
        body: JSON.stringify({
          assignedName,
          contact,
          isTemporary,
          validDays: parseInt(validDays),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create key");
      }

      setAssignedName("");
      setContact({ email: "", phone: "" });
      setIsTemporary(false);
      setValidDays("7");
      setShowCreateForm(false);

      await fetchKeys();
    } catch (err) {
      console.error("Error creating key:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeactivateKey = async (keyId: string) => {
    if (!confirm("Are you sure you want to deactivate this key?")) return;

    try {
      const response = await fetch(`/api/auth/keys/${keyId}/deactivate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user": JSON.stringify(user),
        },
      });

      if (!response.ok) throw new Error("Failed to deactivate key");
      await fetchKeys();
    } catch (err) {
      console.error("Error deactivating key:", err);
    }
  };

  const handleReactivateKey = async (keyId: string) => {
    try {
      const response = await fetch(`/api/auth/keys/${keyId}/reactivate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user": JSON.stringify(user),
        },
      });

      if (!response.ok) throw new Error("Failed to reactivate key");
      await fetchKeys();
    } catch (err) {
      console.error("Error reactivating key:", err);
    }
  };

  const getStatusBadgeColor = (status: KeyStatus) => {
    switch (status) {
      case "unused":
        return "bg-blue-100 text-blue-800";
      case "used":
        return "bg-green-100 text-green-800";
      case "deactivated":
        return "bg-red-100 text-red-800";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-950">
      <nav className="bg-slate-900/80 backdrop-blur border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-white text-2xl font-bold">Developer Console</h1>
            <p className="text-purple-200 text-sm mt-1">Manage registration keys and organization onboarding</p>
          </div>
          <Button
            variant="outline"
            onClick={logout}
            className="bg-purple-600 hover:bg-purple-700 border-purple-400 text-white font-semibold"
          >
            Logout
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Registration Keys</h2>
          <p className="text-purple-200">Generate and manage organization registration keys</p>
        </div>

        <div className="mb-6">
          <Button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold h-11"
          >
            {showCreateForm ? "Cancel" : "+ Generate New Key"}
          </Button>
        </div>

        {showCreateForm && (
          <div className="bg-slate-900/50 backdrop-blur p-6 rounded-xl border border-purple-500/30 mb-6">
            <h3 className="text-xl font-bold text-white mb-6">Generate Registration Key</h3>
            <form onSubmit={handleCreateKey} className="space-y-4">
              <div>
                <Label className="text-purple-200 font-semibold">Assigned Name</Label>
                <Input
                  type="text"
                  placeholder="Contact name"
                  value={assignedName}
                  onChange={(e) => setAssignedName(e.target.value)}
                  className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder-purple-300/50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-purple-200 font-semibold">Contact Email</Label>
                  <Input
                    type="email"
                    placeholder="contact@example.com"
                    value={contact.email}
                    onChange={(e) =>
                      setContact({ ...contact, email: e.target.value })
                    }
                    className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder-purple-300/50"
                  />
                </div>

                <div>
                  <Label className="text-purple-200 font-semibold">Contact Phone</Label>
                  <Input
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={contact.phone}
                    onChange={(e) =>
                      setContact({ ...contact, phone: e.target.value })
                    }
                    className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder-purple-300/50"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-800/30 p-4 rounded-lg border border-purple-500/20">
                <input
                  type="checkbox"
                  id="temporary"
                  checked={isTemporary}
                  onChange={(e) => setIsTemporary(e.target.checked)}
                  className="w-4 h-4 accent-purple-600"
                />
                <Label htmlFor="temporary" className="text-purple-200 font-semibold cursor-pointer">
                  Temporary Key (expires after set days)
                </Label>
              </div>

              {isTemporary && (
                <div>
                  <Label className="text-purple-200 font-semibold">Valid for (days)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={validDays}
                    onChange={(e) => setValidDays(e.target.value)}
                    className="mt-2 bg-slate-800/50 border-purple-500/30 text-white"
                  />
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading || !assignedName}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold h-11"
              >
                {isLoading ? "Creating..." : "Create Key"}
              </Button>
            </form>
          </div>
        )}

        <div className="space-y-4">
          {isLoading && keys.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-block">
                <div className="animate-spin h-8 w-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
              </div>
              <p className="text-purple-300 mt-4">Loading keys...</p>
            </div>
          ) : keys.length === 0 ? (
            <div className="bg-slate-900/50 backdrop-blur p-8 rounded-xl border border-purple-500/30 text-center">
              <p className="text-purple-300">No registration keys yet. Create one to get started.</p>
            </div>
          ) : (
            keys.map((key) => (
              <div
                key={key.id}
                className="bg-slate-900/50 backdrop-blur p-6 rounded-xl border border-purple-500/30 hover:border-purple-500/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-white">{key.assignedName}</h3>
                    <p className="text-sm text-purple-300 font-mono mt-1">
                      {key.value}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadgeColor(key.status)}`}
                  >
                    {key.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-purple-300">Email</p>
                    <p className="text-white font-medium">
                      {key.contact.email || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-purple-300">Phone</p>
                    <p className="text-white font-medium">
                      {key.contact.phone || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-purple-300">Created</p>
                    <p className="text-white font-medium">
                      {new Date(key.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  {key.status === "deactivated" ? (
                    <Button
                      size="sm"
                      onClick={() => handleReactivateKey(key.id)}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      Reactivate
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeactivateKey(key.id)}
                      className="border-red-500/50 text-red-400 hover:bg-red-500/20"
                    >
                      Deactivate
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
