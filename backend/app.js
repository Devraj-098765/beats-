import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables FIRST, before importing any modules that use them
// DOTENVX_QUIET is set in package.json script to suppress messages
dotenv.config();

import userRouter from "./routers/userRouter.js"
import paymentRouter from "./routers/paymentRouter.js"
import sellerRouter from "./routers/sellerRouter.js"
import trackRouter from "./routers/trackRouter.js"
import sellerSalesRouter from "./routers/sellerSalesRouter.js"
import hireRequestRouter from "./routers/hireRequestRouter.js"
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // For parsing FormData
app.use(cookieParser());

// CORS configuration
const normalize = (url) => (url || '').replace(/\/$/, '');
const allowedOrigins = [
  normalize(process.env.APP_BASE_URL) || 'http://localhost:5173',
  normalize(process.env.SELLER_BASE_URL) || 'http://localhost:5173',
  'http://127.0.0.1:5173'
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    const isAllowed = allowedOrigins.some((o) => origin.startsWith(o))
      || origin.includes('localhost')
      || origin.includes('127.0.0.1');
    if (isAllowed) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.options('(.*)', cors(corsOptions));

// Serve uploaded images statically
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
app.use('/uploads', express.static(join(__dirname, 'uploads')));

app.use("/api/users", userRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/sellers", sellerRouter);
app.use("/api/tracks", trackRouter);
app.use("/api/sellers", sellerSalesRouter);
app.use("/api/hire-requests", hireRequestRouter);

export default app;