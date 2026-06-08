const express = require("express");
const router = express.Router();

const laporanController = require("../controllers/laporanController");
const verifyToken = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

// PUBLIC: hanya laporan yang sudah approve / bukan pending
router.get("/", laporanController.getAllLaporan);

// ADMIN: semua laporan termasuk pending
router.get(
  "/admin/all",
  verifyToken,
  checkRole("admin", "super_admin"),
  laporanController.getAllLaporanAdmin
);

// USER: history laporan milik user login
router.get(
  "/my/history",
  verifyToken,
  laporanController.getMyLaporan
);

// STATISTIK
router.get(
  "/statistik/data",
  laporanController.getStatistik
);

// DETAIL
router.get(
  "/:id",
  laporanController.getDetailLaporan
);

// CREATE
router.post(
  "/",
  verifyToken,
  upload.single("image"),
  laporanController.createLaporan
);

// UPDATE STATUS
router.put(
  "/:id",
  verifyToken,
  checkRole("admin", "super_admin"),
  laporanController.updateLaporan
);

// DELETE
router.delete(
  "/:id",
  verifyToken,
  checkRole("admin", "super_admin"),
  laporanController.deleteLaporan
);

module.exports = router;