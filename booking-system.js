const express = require("express");
const redis = require("redis");

const app = express();
app.use(express.json());

const client = redis.createClient();

client.connect().then(() => {
    console.log("Connected to Redis");
});

const TOTAL_SEATS = 100;

async function initializeSeats() {
    const seats = await client.get("available_seats");
    if (!seats) {
        await client.set("available_seats", TOTAL_SEATS);
        console.log("Seats initialized to 100");
    }
}
initializeSeats();

app.post("/api/book", async (req, res) => {
    try {
        let seats = await client.get("available_seats");
        seats = parseInt(seats);

        if (seats <= 0) {
            return res.json({
                success: false,
                message: "No seats available"
            });
        }

        await client.decr("available_seats");

        const bookingId = Date.now();

        res.json({
            success: true,
            bookingId: bookingId,
            remaining: seats - 1
        });

    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
});

app.listen(3000, () => {
    console.log("Booking system running on port 3000");
});