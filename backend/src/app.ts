import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import authRouter from "./routes/auth.js";
import ordersRouter from "./routes/orders.js";
import productsRouter from "./routes/products.js";

const app = express();

const allowedOrigins = env.CORS_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions: cors.CorsOptions = {
  credentials: true,
  origin: (origin, callback) => {
    // Allow requests without an Origin header (for example, health checks).
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    // Vite may move from 5173 to another port when the default is occupied.
    // Keep this convenience limited to local development; production stays allowlisted.
    if (env.NODE_ENV !== "production") {
      try {
        const { hostname } = new URL(origin);
        if (hostname === "localhost" || hostname === "127.0.0.1") {
          callback(null, true);
          return;
        }
      } catch {
        // Invalid Origin values are rejected below.
      }
    }

    callback(null, false);
  },
};

app.disable("x-powered-by");
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "benishop-backend",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
