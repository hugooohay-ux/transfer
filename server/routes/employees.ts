import { RequestHandler } from "express";
import { store, generateId } from "../data/store";

export const handleCreateEmployee: RequestHandler = (req, res) => {
  const { name, email, phone, hourlyRate, notes, teamId } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!["admin", "team_leader"].includes(user.role)) {
    return res.status(403).json({ error: "Only admins and team leaders can create employees" });
  }

  if (!name || hourlyRate === undefined) {
    return res.status(400).json({ error: "Name and hourly rate are required" });
  }

  // Team leaders can only add to their own team
  if (user.role === "team_leader" && teamId !== user.teamId) {
    return res.status(403).json({ error: "Cannot add employees to other teams" });
  }

  const employeeId = generateId();
  const employee = {
    id: employeeId,
    organizationId: user.organizationId,
    teamId,
    name,
    email,
    phone,
    hourlyRate,
    notes,
    createdAt: new Date(),
  };

  store.employees.set(employeeId, employee);
  res.status(201).json(employee);
};

export const handleGetEmployees: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  let employees = Array.from(store.employees.values()).filter(
    (e) => e.organizationId === user.organizationId
  );

  // Team leaders can only see their team's employees
  if (user.role === "team_leader") {
    employees = employees.filter((e) => e.teamId === user.teamId);
  }

  res.json(employees);
};

export const handleUpdateEmployee: RequestHandler = (req, res) => {
  const { employeeId } = req.params;
  const { name, email, phone, hourlyRate, notes } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const employee = store.employees.get(employeeId);
  if (!employee || employee.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Employee not found" });
  }

  // Team leaders can only edit their team's employees
  if (user.role === "team_leader" && employee.teamId !== user.teamId) {
    return res.status(403).json({ error: "Cannot edit employees from other teams" });
  }

  if (name) employee.name = name;
  if (email !== undefined) employee.email = email;
  if (phone !== undefined) employee.phone = phone;
  if (hourlyRate !== undefined) employee.hourlyRate = hourlyRate;
  if (notes !== undefined) employee.notes = notes;

  res.json(employee);
};

export const handleDeleteEmployee: RequestHandler = (req, res) => {
  const { employeeId } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const employee = store.employees.get(employeeId);
  if (!employee || employee.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Employee not found" });
  }

  // Team leaders can only delete their team's employees
  if (user.role === "team_leader" && employee.teamId !== user.teamId) {
    return res.status(403).json({ error: "Cannot delete employees from other teams" });
  }

  store.employees.delete(employeeId);
  res.json({ success: true });
};
