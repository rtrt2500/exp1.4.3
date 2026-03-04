const express = require("express");
const redis = require("redis");

const app = express();
app.use(express.json());

// Use Redis URL from environment (for Render)
const client = redis.createClient({
  url: process.env.REDIS_URL
});

client.connect()
  .then(() => console.log("Connected to Redis"))
  .catch(err => console.error("Redis connection error:", err));

const TOTAL_SEATS = 100;

async function initializeSeats() {
  try {
    const seats = await client.get("available_seats");
    if (!seats) {
      await client.set("available_seats", TOTAL_SEATS);
      console.log("Seats initialized to 100");
    }
  } catch (err) {
    console.error("Initialization error:", err);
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

// Use Render dynamic port
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Booking system running on port ${PORT}`);
});