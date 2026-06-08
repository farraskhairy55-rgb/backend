const express =
  require("express");

const router =
  express.Router();

const verifyToken =
  require(
    "../middleware/authMiddleware"
  );

const roleMiddleware =
  require(
    "../middleware/roleMiddleware"
  );

const userController =
  require(
    "../controllers/userController"
  );

// ==========================
// PROFILE
// ==========================

// GET PROFILE LOGIN
router.get(
  "/profile",
  verifyToken,
  userController.getProfile
);

// UPDATE PROFILE
router.put(
  "/profile",
  verifyToken,
  userController.updateProfile
);

// ==========================
// SUPER ADMIN
// ==========================


router.post(
  "/admin/create",
  verifyToken,
  roleMiddleware("super_admin"),
  userController.createAdmin
);

// GET SEMUA USER
router.get(
  "/",
  verifyToken,
  roleMiddleware("admin", "super_admin"),
  userController.getAllUsers
);

// UPDATE ROLE USER
router.put(
  "/:id",
  verifyToken,
  roleMiddleware(
    "super_admin"
  ),
  userController.updateUserRole
);

// DELETE USER
router.delete(
  "/:id",
  verifyToken,
  roleMiddleware("admin", "super_admin"),
  userController.deleteUser
);


module.exports = router;