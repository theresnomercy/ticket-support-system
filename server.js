const express = require("express");
const bodyParser = require("body-parser");
const cookieSession = require("cookie-session");
const path = require("path");
const storage = require("./storage");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(
  cookieSession({
    name: "session",
    keys: ["d74f36df5dfbadc7ca7d2f6f8e7a58d6"],
    maxAge: 24 * 60 * 60 * 1000,
  })
);

console.log("Initializing data storage...");
storage.loadData();
console.log("Data storage initialized.");

app.use("/", authRoutes);
app.use("/", userRoutes);
app.use("/", adminRoutes);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "views")));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
