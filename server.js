import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Get all supporters (handles pagination)
async function getAllSupporters() {
    let page = 1;
    let supporters = [];

    while (true) {
        const response = await fetch(
            `https://developers.buymeacoffee.com/api/v1/supporters?page=${page}`,
            {
                headers: {
                    Authorization: `Bearer ${process.env.BMC_TOKEN}`
                }
            }
        );

        const data = await response.json();

        supporters.push(...data.data);

        if (!data.next_page_url) break;

        page++;
    }

    return supporters;
}

// Verify endpoint
app.post("/verify", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                error: "Email required"
            });
        }

        const supporters = await getAllSupporters();

        const supporter = supporters.find(
            s => s.support_email === email
        );

        res.json({
            verified: supporter != null
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            error: "Server error"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
});