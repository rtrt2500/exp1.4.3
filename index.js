const express = require("express");

const app = express();
app.use(express.json());

let availableSeats = 100;

app.get("/", (req, res) => {
  res.send("🎟️ Seat Booking System is Running!");
});

app.get("/seats", (req, res) => {
  res.json({ remainingSeats: availableSeats });
});

app.post("/api/book", (req, res) => {
  if (availableSeats <= 0) {
    return res.json({
      success: false,
      message: "No seats available"
    });
  }

  availableSeats--;

  const bookingId = Date.now();

  res.json({
    success: true,
    bookingId,
    remaining: availableSeats
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});