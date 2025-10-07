import dotenv from "dotenv";
dotenv.config();


import morgan from "morgan";
import cors from "cors";
import helmet from "helmet";

import express from "express";
import apiRouter from "./routes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();
const port = process.env.PORT || 8005;


app.use(morgan("dev"));
// Atau lebih eksplisit:
app.use(cors({
  origin: '*'
}));
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(express.urlencoded({ extended: true }));

// global directory
(global as any).__basedir = __dirname;
// global directory
if (process.env.NODE_ENV !== "production") {
  // development
  (global as any).__host = `http://localhost:${port}/api`;
} else {
  // production
  (global as any).__host = `https://api.farmanesia.id/api`;
}

app.use(express.json());
app.use("/api", apiRouter);
app.use(errorHandler);

app.get("/ping", (req, res) => {
  res.status(200).send("OK!");
});

// Uncomment this line to enable cleanup job

app.listen(port, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`);
});
