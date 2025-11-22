

const supplierSchema = require("../models/supplierModel");

// Add Supplier with duplicate name check
exports.addSupplier = async (req, res) => {
    const { name, phone, email, location } = req.body;

    try {
        // Check for duplicate supplier name
        const existingSupplier = await supplierSchema.findOne({ name: name.trim() });
        if (existingSupplier) {
            return res.status(400).json({ message: 'Supplier name already exists' });
        }

        // Create new supplier
        const newSupplier = new supplierSchema({
            name: name.trim(),
            phone,
            email,
            location
        });

        await newSupplier.save();
        res.status(200).json({ message: 'Supplier added' });
        console.log(newSupplier);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all suppliers
exports.getSuppliers = async (req, res) => {
    try {
        const suppliers = await supplierSchema.find();
        res.status(200).json(suppliers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete supplier by ID
exports.deletesupplier = async (req, res) => {
    const { id } = req.params;

    try {
        const deleted = await supplierSchema.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ message: 'Supplier not found' });
        }
        res.status(200).json({ message: 'Supplier deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update supplier by ID with duplicate name check (excluding self)
exports.updateSupplier = async (req, res) => {
    const { id } = req.params;
    const { name, phone, email, location } = req.body;

    try {
        // Check for duplicate name in other suppliers
        const existingSupplier = await supplierSchema.findOne({
            name: name.trim(),
            _id: { $ne: id } // Exclude current supplier from duplicate check
        });

        if (existingSupplier) {
            return res.status(400).json({ message: "Supplier name already exists" });
        }

        // Proceed to update
        const updatedSupplier = await supplierSchema.findByIdAndUpdate(
            id,
            { name: name.trim(), phone, email, location },
            { new: true, runValidators: true }
        );

        if (!updatedSupplier) {
            return res.status(404).json({ message: "Supplier not found" });
        }

        res.status(200).json({ message: "Supplier updated successfully", updatedSupplier });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
