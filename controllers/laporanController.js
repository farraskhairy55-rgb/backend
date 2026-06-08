const db = require("../config/db");

// ==========================
// GET LAPORAN PUBLIC
// hanya tampil jika sudah approve
// pending tidak tampil
// ==========================

exports.getAllLaporan = (req, res) => {
  const sql = `
    SELECT
      laporan.*,
      users.name AS user_name,
      categories.name AS category_name
    FROM laporan
    JOIN users
      ON laporan.user_id = users.id
    JOIN categories
      ON laporan.category_id = categories.id
    WHERE laporan.status != 'pending'
    ORDER BY laporan.created_at DESC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};

// ==========================
// GET SEMUA LAPORAN ADMIN
// termasuk pending
// ==========================

exports.getAllLaporanAdmin = (req, res) => {
  const sql = `
    SELECT
      laporan.*,
      users.name AS user_name,
      categories.name AS category_name
    FROM laporan
    JOIN users
      ON laporan.user_id = users.id
    JOIN categories
      ON laporan.category_id = categories.id
    ORDER BY laporan.created_at DESC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};

// ==========================
// CREATE LAPORAN
// status default pending
// ==========================

exports.createLaporan = (req, res) => {
  const {
  title,
  description,
  category_id,
  location,
  latitude,
  longitude,
} = req.body;

  if (
    !title ||
    !description ||
    !category_id ||
    !location
  ) {
    return res.status(400).json({
      message: "Semua field wajib diisi",
    });
  }

  const image = req.file ? req.file.filename : null;

  const sql = `
  INSERT INTO laporan
  (
    user_id,
    category_id,
    title,
    description,
    location,
    latitude,
    longitude,
    image,
    status
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
`;

  db.query(
    sql,
    [
      req.user.id,
      category_id,
      title,
      description,
      location,
      latitude,
      longitude,
      image,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message:
          "Laporan berhasil dibuat dan menunggu persetujuan admin",
      });
    }
  );
};

// ==========================
// DETAIL LAPORAN
// ==========================

exports.getDetailLaporan = (req, res) => {
  const sql = `
    SELECT
      laporan.*,
      users.name AS user_name,
      categories.name AS category_name
    FROM laporan
    JOIN users
      ON laporan.user_id = users.id
    JOIN categories
      ON laporan.category_id = categories.id
    WHERE laporan.id=?
  `;

  db.query(
    sql,
    [req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (result.length === 0) {
        return res.status(404).json({
          message: "Laporan tidak ditemukan",
        });
      }

      res.json(result[0]);
    }
  );
};

// ==========================
// UPDATE STATUS LAPORAN
// ==========================

exports.updateLaporan = (req, res) => {
  const { status } = req.body;

  const allowedStatus = [
    "pending",
    "process",
    "selesai",
  ];

  if (!status) {
    return res.status(400).json({
      message: "Status wajib diisi",
    });
  }

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({
      message: "Status tidak valid",
    });
  }

  const sql = `
    UPDATE laporan
    SET status=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      status,
      req.params.id,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message:
          "Status laporan berhasil diupdate",
      });
    }
  );
};

// ==========================
// DELETE LAPORAN
// ==========================

exports.deleteLaporan = (req, res) => {
  const laporanId = req.params.id;

  const deleteComments = `
    DELETE FROM comments
    WHERE laporan_id = ?
  `;

  db.query(deleteComments, [laporanId], (err) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal menghapus komentar laporan",
        error: err,
      });
    }

    const deleteLaporan = `
      DELETE FROM laporan
      WHERE id = ?
    `;

    db.query(deleteLaporan, [laporanId], (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal menghapus laporan",
          error: err,
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Laporan tidak ditemukan",
        });
      }

      res.json({
        message: "Laporan berhasil dihapus",
      });
    });
  });
};

// ==========================
// STATISTIK
// ==========================

exports.getStatistik = (req, res) => {
  const sql = `
    SELECT
      COUNT(*) AS total,

      SUM(
        CASE
          WHEN status='pending'
          THEN 1
          ELSE 0
        END
      ) AS pending,

      SUM(
        CASE
          WHEN status='process'
          THEN 1
          ELSE 0
        END
      ) AS process,

      SUM(
        CASE
          WHEN status='selesai'
          THEN 1
          ELSE 0
        END
      ) AS selesai
    FROM laporan
  `;

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result[0]);
  });
};

// ==========================
// GET HISTORY LAPORAN USER
// ==========================

exports.getMyLaporan = (req, res) => {
  const sql = `
    SELECT
      laporan.*,
      users.name AS user_name,
      categories.name AS category_name
    FROM laporan
    JOIN users
      ON laporan.user_id = users.id
    JOIN categories
      ON laporan.category_id = categories.id
    WHERE laporan.user_id = ?
    ORDER BY laporan.created_at DESC
  `;

  db.query(
    sql,
    [req.user.id],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json(result);
    }
  );
};