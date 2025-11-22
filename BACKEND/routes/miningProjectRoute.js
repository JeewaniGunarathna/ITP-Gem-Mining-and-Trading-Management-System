const express = require("express");
const router = express.Router();
const MiningProject = require("../models/Miningproject");
const Land = require("../models/Land");
const Machine = require("../models/machineModel"); // New: Machine model

// Get all lands (for selection)
router.get("/lands", async (req, res) => {
  try {
    const lands = await Land.find();
    res.json(lands);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch lands" });
  }
});

// Get all machines (for selection)
router.get("/machines", async (req, res) => {
  try {
    const machines = await Machine.find();
    res.json(machines);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch machines" });
  }
});

// Create mining project with multiple machines
router.post("/", async (req, res) => {
  const { name, description, budget, assignedLand, assignedMachines } = req.body;

  if (!assignedLand) {
    return res.status(400).json({ message: "Assigned land is required" });
  }

  try {
    const newProject = new MiningProject({
      name,
      description,
      budget,
      assignedLand,
      assignedMachines, // New: Save machine list
    });

    await newProject.save();
    res.status(201).json({ message: "Mining project created successfully", project: newProject });
  } catch (err) {
    res.status(500).json({ message: "Failed to create project", error: err.message });
  }
});

module.exports = router;
