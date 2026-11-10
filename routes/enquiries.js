
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Save a visitor's property enquiry
router.post("/", async (req, res) => {
    try {
        const {
            customer_name,
            email,
            phone,
            project_id,
            message
        } = req.body;

        // Validate required fields
        if (
            !customer_name?.trim() ||
            !phone?.trim()
        ) {
            return res.status(400).send(
                "Please enter your name and phone number."
            );
        }

        // Convert empty project selection to NULL
        const selectedProject = project_id
            ? Number(project_id)
            : null;

        if (
            selectedProject !== null &&
            (!Number.isInteger(selectedProject) ||
             selectedProject <= 0)
        ) {
            return res.status(400).send(
                "Please select a valid property."
            );
        }

        // Verify that the selected property exists
        if (selectedProject !== null) {
            const [projects] = await db.query(
                "SELECT id FROM projects WHERE id = ?",
                [selectedProject]
            );

            if (projects.length === 0) {
                return res.status(400).send(
                    "The selected property does not exist."
                );
            }
        }

        // Save enquiry in MySQL
        const [result] = await db.query(
            `INSERT INTO enquiries
            (customer_name, email, phone, project_id, message)
            VALUES (?, ?, ?, ?, ?)`,
            [
                customer_name.trim(),
                email?.trim() || null,
                phone.trim(),
                selectedProject,
                message?.trim() || null
            ]
        );

        console.log(
            "New enquiry saved. ID:",
            result.insertId
        );

res.redirect("/contact?enquiry=success");
    } catch (error) {
        console.error("Enquiry error:", error);
        res.status(500).send(
            "Unable to submit your enquiry. Please try again."
        );
    }
});

module.exports = router;
