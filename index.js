import express from "express";
import fs from "fs-extra";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const DB_FILE = "./supporters.json";

// Ensure database exists
async function initDB() {
    const exists = await fs.pathExists(DB_FILE);
    if (!exists) {
        await fs.writeJson(DB_FILE, []);
    }
}

async function getSupporters() {
    return await fs.readJson(DB_FILE);
}

async function saveSupporter(email) {
    const supporters = await getSupporters();

    if (!supporters.includes(email)) {
        supporters.push(email);
        await fs.writeJson(DB_FILE, supporters);
    }
}

// =========================
// BUY ME A COFFEE WEBHOOK
// =========================

app.post("/api/bmc-webhook", async (req, res) => {
    try {
        const payload = req.body;

        const supporterEmail = payload.payer_email;

        if (!supporterEmail) {
            return res.status(400).send("No email received");
        }

        await saveSupporter(supporterEmail);

        console.log("Saved supporter:", supporterEmail);

        res.status(200).send("Webhook received");
    }
    catch (err) {
        console.error(err);
        res.status(500).send("Server error");
    }
});

// =========================
// VERIFY SUPPORTER
// =========================

app.get("/api/verify", async (req, res) => {
    try {
        const queryEmail = req.query.email;

        if (!queryEmail) {
            return res.status(400).json({
                isSupporter: false
            });
        }

        const supporters = await getSupporters();

        const exists = supporters.includes(queryEmail);

        res.status(200).json({
            isSupporter: exists
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({
            isSupporter: false
        });
    }
});

// =========================

initDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});