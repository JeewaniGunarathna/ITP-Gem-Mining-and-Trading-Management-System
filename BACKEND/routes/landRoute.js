const express = require("express");
const multer = require("multer");
const path = require("path");
const Land = require("../models/Land"); // Import your Land model

const router = express.Router();

// Set up storage engine for multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // Save images in 'uploads/' folder
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Rename file with timestamp
    }
});

// File filter to allow only images
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed!"), false);
    }
};

// Multer middleware
const upload = multer({ storage, fileFilter });

// Route to add new land with image upload
router.post("/addLand", upload.single("image"), async (req, res) => {
    try {
        console.log("Received request:", req.body);
        console.log("Uploaded file:", req.file);

        let { landName, latitude, longitude, areaSize, soilType, gemTypes, status } = req.body;

        // Convert `gemTypes` to an array
        if (typeof gemTypes === "string") {
            gemTypes = gemTypes.split(",").map((gem) => gem.trim());
        }

        // Convert numeric fields
        latitude = Number(latitude);
        longitude = Number(longitude);
        areaSize = Number(areaSize);

        console.log("Final parsed values:", { landName, latitude, longitude, areaSize, soilType, gemTypes, status });

        // Validation checks
        if (!landName || isNaN(latitude) || isNaN(longitude) || isNaN(areaSize) || !soilType || !gemTypes.length || !status) {
            return res.status(400).json({ error: "Invalid input fields" });
        }

        const imageUrl = req.file ? `uploads/${req.file.filename}` : null;

        // Create new land entry
        const newLand = new Land({
            landName,
            latitude,
            longitude,
            areaSize,
            soilType,
            gemTypes,
            status,
            imageUrl
        });

        console.log("Saving to DB:", newLand); // Debugging
        await newLand.save();
        console.log("Land saved successfully!");

        res.status(201).json({ message: "Land Added Successfully", land: newLand });

    } catch (err) {
        console.error("Error adding land:", err);
        res.status(500).json({ error: "Error adding land" });
    }
});


// Get all lands
router.get("/getLand", async (req, res) => {
    try {
        const lands = await Land.find();
        res.status(200).json(lands);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error fetching lands" });
    }
});

// Get a specific land by ID
router.get("/getLand/:id", async (req, res) => {
    try {
        const land = await Land.findById(req.params.id);
        if (!land) {
            return res.status(404).json({ error: "Land not found" });
        }
        res.status(200).json(land);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error fetching land" });
    }
});

// Update a land by ID
router.put("/updateLand/:id", upload.single("image"), async (req, res) => {
    try {
        const { landName, latitude, longitude, areaSize, soilType, gemTypes, status } = req.body;

        let updateData = { landName, latitude, longitude, areaSize, soilType, gemTypes, status };

        // If an image is uploaded, update the image URL
        if (req.file) {
            updateData.imageUrl = `uploads/${req.file.filename}`;
        }

        const updatedLand = await Land.findByIdAndUpdate(req.params.id, updateData, { new: true });

        if (!updatedLand) {
            return res.status(404).json({ error: "Land not found" });
        }

        res.status(200).json({ message: "Land Updated Successfully", land: updatedLand });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error updating land" });
    }
});

// Delete a land by ID
router.delete("/deleteLand/:id", async (req, res) => {
    try {
        const deletedLand = await Land.findByIdAndDelete(req.params.id);
        if (!deletedLand) {
            return res.status(404).json({ error: "Land not found" });
        }
        res.status(200).json({ message: "Land Deleted Successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error deleting land" });
    }
});

// Serve uploaded images statically
router.use("/uploads", express.static("uploads"));

module.exports = router;
