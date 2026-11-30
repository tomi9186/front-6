const path = require("path");
const express = require("express");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const app = express();
const port = Number(process.env.PORT) || 3001;

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));

app.post("/api/contact", async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (typeof body.website === "string" && body.website.trim()) {
        return res.json({ message: "Poruka je uspješno poslana." });
    }

    const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const validSubject = subject.length > 0 && !/[\r\n]/.test(subject);
    if (
        !firstName ||
        firstName.length > 80 ||
        !lastName ||
        lastName.length > 80 ||
        !validEmail ||
        email.length > 254 ||
        !validSubject ||
        subject.length > 160 ||
        !message ||
        message.length > 5000
    ) {
        return res.status(400).json({ message: "Provjerite unesene podatke i pokušajte ponovno." });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const to = process.env.CONTACT_EMAIL || "info@menuto.hr";
    if (!apiKey || !from) {
        console.error("Contact form is unavailable: Resend server configuration is missing.");
        return res.status(503).json({ message: "Slanje poruka trenutno nije dostupno." });
    }

    try {
        const resendResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                from,
                to: [to],
                reply_to: email,
                subject: `Kontakt obrazac: ${subject}`,
                text: [
                    `Ime: ${firstName} ${lastName}`,
                    `Email: ${email}`,
                    `Naslov: ${subject}`,
                    "",
                    message
                ].join("\n")
            })
        });

        if (!resendResponse.ok) {
            const errorDetails = await resendResponse.text();
            console.error(
                `Resend rejected a contact message (${resendResponse.status}):`,
                errorDetails.slice(0, 500)
            );
            return res.status(502).json({ message: "Poruku trenutno nije moguće poslati. Pokušajte kasnije." });
        }

        return res.json({ message: "Hvala! Vaša poruka je uspješno poslana." });
    } catch (error) {
        console.error("Resend contact request failed:", error);
        return res.status(502).json({ message: "Poruku trenutno nije moguće poslati. Pokušajte kasnije." });
    }
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.status === 413) {
        return res.status(413).json({ message: "Zahtjev je prevelik." });
    }

    if (error instanceof SyntaxError && error.status === 400) {
        return res.status(400).json({ message: "Tijelo zahtjeva nije valjan JSON." });
    }

    console.error("Unhandled contact API error:", error);
    return res.status(500).json({ message: "Došlo je do pogreške. Pokušajte kasnije." });
});

if (process.env.NODE_ENV === "production") {
    const buildPath = path.join(__dirname, "build");
    app.use(express.static(buildPath));
    app.use("/api", (req, res) => {
        res.status(404).json({ message: "API ruta nije pronađena." });
    });
    app.get(/.*/, (req, res) => {
        res.sendFile(path.join(buildPath, "index.html"));
    });
}

app.listen(port, () => {
    console.log(`MENUTO API listening on port ${port}`);
});
