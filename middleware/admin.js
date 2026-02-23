module.exports = function (req, res, next) {
  const adminEmail = "mohammedarshak832@gmail.com"; // YOUR ADMIN EMAIL

  if (req.user !== adminEmail) {
    return res.status(403).json({ msg: "Access denied" });
  }

  next();
};
