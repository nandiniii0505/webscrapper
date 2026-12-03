const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config({ path: path.resolve(__dirname, ".env") });
const scraperRoutes = require("./routes/scraperRoutes");
const connectDb = require("./config/db");
const authRouter = require("./routes/authRoutes");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/scraper", scraperRoutes);

const frontendDistPath = path.resolve(__dirname, "..", "frontend", "dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");

if (fs.existsSync(frontendIndexPath)) {
    app.use(express.static(frontendDistPath));

    app.use((req, res, next) => {
        if (req.method === "GET" && !req.path.startsWith("/api")) {
            return res.sendFile(frontendIndexPath);
        }
        return next();
    });
} else {
    app.get("/", (req, res) => {
        res.send("Working");
    });
}

app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

const startServer = async () => {
    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET environment variable is not set");
        process.exit(1);
    }
    await connectDb();
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server is started on port ${PORT}`);
    });
};

startServer();