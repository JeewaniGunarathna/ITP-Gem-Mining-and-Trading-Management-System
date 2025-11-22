const express = require("express");
const Investor = require("../models/investorModel");
const multer = require("multer");
const path = require("path");

const router = express.Router();

// Setup storage engine for multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Save images in 'uploads' folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Unique filename
  },
});

// File filter (only allow images)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    return cb(new Error("Only images (JPEG, JPG, PNG) are allowed"));
  }
};

// Upload middleware
const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Limit file size to 2MB
  fileFilter: fileFilter,
});

// Get all investors
router.get("/display", async (req, res) => {
  try {
    const investors = await Investor.find();
    res.json(investors);
  } catch (err) {
    res.status(500).json({ message: "Error fetching investors", error: err });
  }
});

// Add new investor with image upload
router.post("/add", upload.single("image"), async (req, res) => {
  try {
    const { name, funds, contact, address } = req.body;
    const image = req.file ? req.file.filename : null;

    if (!image) {
      return res.status(400).json({ message: "Image upload required" });
    }

    const newInvestor = new Investor({ name, funds, contact, address, image });
    await newInvestor.save();
    res.status(201).json(newInvestor);
  } catch (err) {
    res.status(500).json({ message: "Error adding investor", error: err });
  }
});

// Update investor (with optional image update)
router.put("/update/:id", upload.single("image"), async (req, res) => {
  try {
    const { name, funds, contact, address } = req.body;
    const updatedData = { name, funds, contact, address };

    if (req.file) {
      updatedData.image = req.file.filename;
    }

    const updatedInvestor = await Investor.findByIdAndUpdate(req.params.id, updatedData, { new: true });
    res.json(updatedInvestor);
  } catch (err) {
    res.status(500).json({ message: "Error updating investor", error: err });
  }
});

// Delete investor
router.delete("/delete/:id", async (req, res) => {
  try {
    await Investor.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Investor deleted!" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting investor", error: err });
  }
});

module.exports = router;
