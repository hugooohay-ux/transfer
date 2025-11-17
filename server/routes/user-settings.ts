import { RequestHandler } from "express";
import { store } from "../data/store";

export const handleChangePassword: RequestHandler = (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const dbUser = store.users.get(user.id);
  if (!dbUser) {
    return res.status(404).json({ error: "User not found" });
  }

  // Verify old password (unless on first login)
  if (!user.firstLogin && dbUser.password !== oldPassword) {
    return res.status(400).json({ error: "Current password is incorrect" });
  }

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: "New password must be at least 6 characters" });
  }

  dbUser.password = newPassword;
  dbUser.firstLogin = false;

  // Return updated user without password
  const { password: _pwd, ...userWithoutPassword } = dbUser;
  res.json(userWithoutPassword);
};

export const handleGetUserProfile: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const dbUser = store.users.get(user.id);
  if (!dbUser) {
    return res.status(404).json({ error: "User not found" });
  }

  const { password: _pwd, ...userWithoutPassword } = dbUser;
  res.json(userWithoutPassword);
};
