const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

// Dummy user data (replace with database in real use)
const users = [
  { id: 1, username: "admin", password: "admin123", role: "admin" },
  { id: 2, username: "mod", password: "mod123", role: "moderator" },
  { id: 3, username: "user", password: "user123", role: "user" }
];

const SECRET = "MY_SECRET_KEY";

// --- Login Route ---
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    u => u.username === username && u.password === password
  );
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: "1h" });
  res.json({ message: "Login successful", token });
});

// --- Middleware for Authentication ---
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(403).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
}

// --- Middleware for Role Authorization ---
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied: insufficient role" });
    }
    next();
  };
}

// --- Protected Routes ---
app.get("/admin", authenticate, authorize("admin"), (req, res) => {
  res.send("👑 Welcome Admin! Full access granted.");
});

app.get("/moderator", authenticate, authorize("admin", "moderator"), (req, res) => {
  res.send("🧑‍💻 Welcome Moderator! You can manage content.");
});

app.get("/user", authenticate, authorize("admin", "moderator", "user"), (req, res) => {
  res.send("🙋 Welcome User! You can view your profile.");
});

// --- Start Server ---
app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));
