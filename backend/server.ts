import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./libs/db.js";
import { connectRedis } from "./config/redis.js";
import { AuthRoutes } from "./routes/AuthRoutes.js";
import BlogRoutes from "./routes/BlogRoutes.js";
import contactRoutes from "./routes/ContactRoutes.js"
import cookieParser from "cookie-parser";




dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/auth", AuthRoutes);
app.use("/blogs", BlogRoutes);
app.use("/api/contact", contactRoutes);

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();

    app.listen(PORT, () => {
      console.log(`Server running at port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
