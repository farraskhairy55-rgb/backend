const roleMiddleware = (...roles) => {
  return (req, res, next) => {

    console.log(
      "ROLE USER:",
      req.user.role
    );

    if (
      !roles.includes(req.user.role)
    ) {
      return res.status(403).json({
        message: "Akses ditolak",
      });
    }

    next();
  };
};

module.exports = roleMiddleware;