
app.get("/", async (req, res) => {
    try {
        const [projects] = await db.query(
            "SELECT * FROM projects ORDER BY created_at DESC"
        );

        res.render("home", {
            projects: projects,
            enquirySuccess: req.query.enquiry === "success"
        });
    } catch (error) {
        console.error("Home page error:", error);
        res.status(500).send(
            "Unable to load properties. Please try again later."
        );
    }
});
