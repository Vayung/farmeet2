const express = require('express');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const { default: mongoose } = require('mongoose');

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const messageRoutes = require("./routes/messageRoutes");
const User = require("./models/User");
const rejectMongoOperators = require("./middleware/rejectMongoOperators");

const app = express();

// Rate limiter to protect against brute-force and DoS attacks
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(express.json({ limit: "10kb" }));
app.use(rejectMongoOperators);

// Apply rate limiter to all /api routes
app.use("/api", apiLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    await User.syncIndexes();
    console.log("MONGODB CONNECTED");
  })
  .catch((err) => console.log(err));

app.listen(process.env.PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
