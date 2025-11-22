const SalaryRecord = require("../models/SalaryRecord");

// Create new salary record
exports.createSalaryRecord = async (req, res) => {
  try {
    const salaryRecord = new SalaryRecord(req.body);
    await salaryRecord.save();
    res.status(201).json(salaryRecord);
  } catch (error) {
    console.error("Create error:", error);
    res.status(500).json({ message: "Failed to create salary record" });
  }
};

// Get all salary records
exports.getSalaryRecords = async (req, res) => {
  try {
    const records = await SalaryRecord.find().sort({ createdAt: -1 });
    res.status(200).json(records);
  } catch (error) {
    console.error("Fetch error:", error);
    res.status(500).json({ message: "Failed to fetch salary records" });
  }
};

// Update a salary record
exports.updateSalaryRecord = async (req, res) => {
  try {
    const updated = await SalaryRecord.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Record not found" });
    res.status(200).json(updated);
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ message: "Failed to update salary record" });
  }
};

// Delete a salary record
exports.deleteSalaryRecord = async (req, res) => {
  try {
    const deleted = await SalaryRecord.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Record not found" });
    res.status(200).json({ message: "Record deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: "Failed to delete salary record" });
  }
};
