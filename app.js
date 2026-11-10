const enquiryRoutes = require("./routes/enquiries");
const adminRoutes = require("./routes/admin");
console.log("ADMIN ROUTE FILE:", require.resolve("./routes/admin"));
console.log("ADMIN ROUTES:", adminRoutes.stack.map(r => ({
    path: r.route && r.route.path,
    methods: r.route && Object.keys(r.route.methods)
})));
const express = require("express");
const path = require("path");
const session = require("express-session");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import database connection
const db = require("./config/db");

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
    session({
        secret: process.env.SESSION_SECRET || "woodwest-estates-secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            maxAge: 1000 * 60 * 60
        }
    })
);

app.use("/enquiries", enquiryRoutes);
app.use("/admin", adminRoutes);



app.use("/enquiries", enquiryRoutes);
app.use("/admin", adminRoutes);


// Make project name available to EJS views
app.use((req, res, next) => {
    res.locals.siteName = "Woodwest Estates";
    next();
});

// Home page
app.get("/", async (req, res) => {
    try {
        const [projects] = await db.query(
            "SELECT * FROM projects ORDER BY created_at DESC LIMIT 6"
        );

        
res.render("home", {
    projects: projects,
    enquirySuccess: req.query.enquiry === "success"
});

    } catch (error) {
console.error("Home page error:", error);
        res.status(500).send(
            "Unable to load projects. Please check your MySQL database."
        );
    }
});

// All projects page
app.get("/projects", async (req, res) => {
    try {
        const [projects] = await db.query(
            "SELECT * FROM projects ORDER BY created_at DESC"
        );

        res.render("projects", { projects });
    } catch (error) {
        console.error("Projects page error:", error.message);
        res.status(500).send("Unable to load projects.");
    }
});


/* CONTACT PAGE */
app.get("/contact", (req, res) => {
    res.render("contact", {
        enquirySuccess: req.query.enquiry === "success"
    });
});
/* ABOUT US */
app.get("/about-us", (req, res) => {
    res.render("about", { activePage: "about" });
});

/* LEADERSHIP */
app.get("/about-us/leadership", (req, res) => {
    res.render("leadership", { activePage: "about" });
});

/* SUSTAINABILITY */
app.get("/about-us/sustainability", (req, res) => {
    res.render("sustainability", { activePage: "about" });
});

/* NEWS AND MEDIA */
app.get("/news", (req, res) => {
    res.render("news", { activePage: "news" });
});

/* SITE VISIT PAGE */
app.get("/site-visit", async (req, res) => {
    try {
        const [projects] = await db.query(
            "SELECT id, name, location FROM projects ORDER BY name"
        );

        res.render("site-visit", { projects });
    } catch (error) {
        console.error("Site visit page error:", error.message);
        res.status(500).send("Unable to load the site visit page.");
    }
});


// Health check
app.get("/health", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS database_name"
        );

        res.json({
            status: "OK",
            database: rows[0].database_name
        });
    } catch (error) {
        res.status(500).json({
            status: "Database connection failed",
            error: error.message
        });
    }
});

// 404 page
app.use((req, res) => {
    res.status(404).send("Page not found.");
});

// Start server
app.listen(PORT, () => {
    console.log(`Woodwest Estates running at http://localhost:${PORT}`);
});
