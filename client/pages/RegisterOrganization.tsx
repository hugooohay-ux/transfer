import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, ArrowLeft } from "lucide-react";

export default function RegisterOrganization() {
  const [organizationName, setOrganizationName] = useState("");
  const [registrationKey, setRegistrationKey] = useState("");
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register-organization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationName,
          registrationKey,
          adminUsername,
          adminPassword,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Registration failed");
      }

      navigate("/login", {
        replace: true,
        state: { message: "Organization registered successfully. Please log in." },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-green-100">
          <div className="mb-8 flex flex-col items-center">
            <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center mb-4">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Register Organization
            </h1>
            <p className="text-slate-500 text-center">Create your organization account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="orgName" className="text-slate-700 font-semibold text-sm">
                Organization Name
              </Label>
              <Input
                id="orgName"
                type="text"
                placeholder="Your organization name"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                disabled={isLoading}
                className="mt-2 h-11 bg-slate-50 border-slate-200 focus:bg-white"
              />
            </div>

            <div>
              <Label htmlFor="key" className="text-slate-700 font-semibold text-sm">
                Registration Key
              </Label>
              <Input
                id="key"
                type="text"
                placeholder="Enter registration key"
                value={registrationKey}
                onChange={(e) => setRegistrationKey(e.target.value)}
                disabled={isLoading}
                className="mt-2 h-11 bg-slate-50 border-slate-200 focus:bg-white font-mono text-sm"
              />
            </div>

            <div>
              <Label htmlFor="adminUsername" className="text-slate-700 font-semibold text-sm">
                Admin Username
              </Label>
              <Input
                id="adminUsername"
                type="text"
                placeholder="Admin username"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                disabled={isLoading}
                className="mt-2 h-11 bg-slate-50 border-slate-200 focus:bg-white"
              />
            </div>

            <div>
              <Label htmlFor="adminPassword" className="text-slate-700 font-semibold text-sm">
                Temporary Admin Password
              </Label>
              <Input
                id="adminPassword"
                type="password"
                placeholder="Temporary password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                disabled={isLoading}
                className="mt-2 h-11 bg-slate-50 border-slate-200 focus:bg-white"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-medium">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/login")}
                disabled={isLoading}
                className="flex-1 h-11 border-slate-200"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button
                type="submit"
                disabled={
                  isLoading ||
                  !organizationName ||
                  !registrationKey ||
                  !adminUsername ||
                  !adminPassword
                }
                className="flex-1 h-11 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold"
              >
                {isLoading ? "Registering..." : "Register"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
