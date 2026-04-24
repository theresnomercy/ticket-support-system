const express = require("express");
const storage = require("../storage");
const { requireAuth } = require("../middleware");

const router = express.Router();

router.get("/", requireAuth, (req, res) => {
  if (req.session.role === "ADMIN") {
    return res.redirect("/admin/users");
  }
  res.sendFile("home.html", { root: __dirname + "/../views" });
});

router.get("/tickets", requireAuth, (req, res) => {
  if (req.session.role === "ADMIN") {
    return res.redirect("/admin/users");
  }
  res.sendFile("tickets.html", { root: __dirname + "/../views" });
});

router.get("/api/tickets", requireAuth, (req, res) => {
  // Force renumbering before loading tickets to ensure no gaps
  storage.forceRenumberTickets();
  const data = storage.loadData();
  const userTickets = data.tickets.filter(
    (t) => t.createdById === req.session.userId
  );
  res.json(userTickets);
});

router.post("/api/tickets", requireAuth, (req, res) => {
  const { title, description } = req.body;

  if (!title || title.length < 3 || title.length > 100) {
    return res
      .status(400)
      .json({ error: "يجب أن يكون العنوان بين 3 و 100 حرف" });
  }

  if (!description || description.length < 10 || description.length > 2000) {
    return res
      .status(400)
      .json({ error: "يجب أن يكون الوصف بين 10 و 2000 حرف" });
  }

  const ticketId = storage.getNextId("ticket");
  const data = storage.loadData();
  const now = new Date().toISOString();

  const ticket = {
    id: ticketId,
    title: title.trim(),
    description: description.trim(),
    status: "IN_PROGRESS",
    adminNote: null,
    rejectionReason: null,
    createdById: req.session.userId,
    createdAt: now,
    updatedAt: now,
  };

  data.tickets.push(ticket);
  storage.saveData(data);

  res.json(ticket);
});

module.exports = router;
