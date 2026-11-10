
const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

const router = express.Router();
router.get("/test", (req, res) => {
    res.send("Admin routes are working!");
});

// Protect admin-only pages
function requireAdmin(req, res, next) {
    if (!req.session.admin) {
        return res.redirect("/admin/login");
    }

    next();
}



 // Display login page
router.get("/login", (req, res) => {
    console.log("LOGIN ROUTE HIT");
    res.render("admin-login", { error: null });
});

// Process login
router.post("/login", async (req, res) => {
    try {
        const identifier = (req.body.identifier || "").trim();
        const password = req.body.password || "";

        if (!identifier || !password) {
            return res.status(400).render("admin-login", {
                error: "Please enter your username/email and password."
            });
        }

        const [admins] = await db.query(
            `SELECT id, username, email, password
             FROM admins
             WHERE username = ? OR email = ?
             LIMIT 1`,
            [identifier, identifier]
        );

        if (
            admins.length === 0 ||
            !(await bcrypt.compare(password, admins[0].password))
        ) {
            return res.status(401).render("admin-login", {
                error: "Invalid username/email or password."
            });
        }

        // Create a fresh session after successful authentication
        req.session.regenerate((err) => {
            if (err) {
                console.error("Session error:", err);
                return res.status(500).render("admin-login", {
                    error: "Unable to sign in. Please try again."
                });
            }

            req.session.admin = {
                id: admins[0].id,
                username: admins[0].username
            };

            req.session.save((saveError) => {
                if (saveError) {
                    console.error("Session save error:", saveError);
                    return res.status(500).send("Unable to start admin session.");
                }

                res.redirect("/admin/dashboard");
            });
        });
    } catch (error) {
        console.error("Admin login error:", error);
        res.status(500).render("admin-login", {
            error: "A server error occurred. Please try again."
        });
    }
});

// Protected admin dashboard
router.get("/dashboard", requireAdmin, async (req, res) => {
    try {
        const [[enquiryCount]] = await db.query(
            "SELECT COUNT(*) AS total FROM enquiries"
        );

        const [[projectCount]] = await db.query(
            "SELECT COUNT(*) AS total FROM projects"
        );

        const [[visitCount]] = await db.query(
            "SELECT COUNT(*) AS total FROM site_visits"
        );

        const [enquiries] = await db.query(
            `SELECT e.id, e.customer_name, e.email, e.phone,
                    e.status, e.created_at, p.name AS project_name
             FROM enquiries e
             LEFT JOIN projects p ON p.id = e.project_id
             ORDER BY e.created_at DESC
             LIMIT 10`
        );

        res.render("admin-dashboard", {
            admin: req.session.admin,
            enquiryCount: enquiryCount.total,
            projectCount: projectCount.total,
            visitCount: visitCount.total,
            enquiries
        });
    } catch (error) {
        console.error("Admin dashboard error:", error);
        res.status(500).send(
            "Unable to load dashboard. Check your database tables and columns."
        );
    }
});

// Log out using POST
router.post("/logout", requireAdmin, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Admin logout error:", error);
            return res.status(500).send("Unable to log out.");
        }

        res.clearCookie("connect.sid");
        res.redirect("/admin/login");
    });
});

module.exports = router;
