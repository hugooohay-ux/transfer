import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  handleLogin,
  handleRegisterOrganization,
  handleGenerateRegistrationKey,
  handleGetRegistrationKeys,
  handleGetKeyDetails,
  handleDeactivateKey,
  handleReactivateKey,
  handleDeleteKey,
} from "./routes/auth";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Auth routes
  app.post("/api/auth/login", handleLogin);
  app.post("/api/auth/register-organization", handleRegisterOrganization);
  app.post("/api/auth/generate-key", handleGenerateRegistrationKey);
  app.get("/api/auth/keys", handleGetRegistrationKeys);
  app.get("/api/auth/keys/:keyId", handleGetKeyDetails);
  app.post("/api/auth/keys/:keyId/deactivate", handleDeactivateKey);
  app.post("/api/auth/keys/:keyId/reactivate", handleReactivateKey);
  app.delete("/api/auth/keys/:keyId", handleDeleteKey);

  return app;
}
