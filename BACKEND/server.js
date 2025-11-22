const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const path = require("path");


// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express
const app = express();

// Middleware
app.use(express.json());  // Parse JSON request bodies
app.use(cors());          // Enable Cross-Origin Resource Sharing

// Default API route
app.get("/", (req, res) => {
    res.send("API is running...");
});


app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Import Routes
const userRouter = require("./routes/userRoute");
app.use("/user", userRouter);
const landRouter = require("./routes/landRoute");
app.use("/land", landRouter);
const miningProjectRouter = require("./routes/miningProjectRoute");
app.use("/projects", miningProjectRouter);
const machineRouter = require("./routes/machineRoute");
app.use("/machine", machineRouter);
const supplierRouter = require("./routes/supplierRoute");
app.use("/supplier", supplierRouter);
const investorRouter = require("./routes/investorRoutes");
app.use("/investor", investorRouter);
const financialRouter = require("./routes/financialRoutes");
app.use("/financial", financialRouter);
const employeeRouter = require("./routes/employeeRoutes");
app.use("/employee", employeeRouter);
const salaryRouter = require("./routes/salaryRoutes");
app.use("/salary", salaryRouter);   
const messageRouter = require("./routes/messageRoutes");
app.use("/message", messageRouter);

// Define Port & Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));
