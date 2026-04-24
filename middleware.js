const storage = require("./storage");

function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.redirect("/login");
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.redirect("/login");
  }

  const data = storage.loadData();
  const user = data.users.find((u) => u.id === req.session.userId);

  if (!user || user.role !== "ADMIN" || user.status !== "ACTIVE") {
    return res.status(403).send("Access denied. Admin privileges required.");
  }

  next();
}

module.exports = {
  requireAuth,
  requireAdmin,
};
