const db = require("../config/db");
const bcrypt = require("bcryptjs");

// GET semua user
exports.getAllUsers = (req, res) => {
  const sql = `
    SELECT
      id,
      name,
      email,
      role,
      created_at
    FROM users
    ORDER BY id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};

// CREATE ADMIN
exports.createAdmin = async (req, res) => {
  const { name, email, password } =
    req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Semua field wajib diisi",
    });
  }

  const checkEmail = `
    SELECT id FROM users
    WHERE email=?
  `;

  db.query(
    checkEmail,
    [email],
    async (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (result.length > 0) {
        return res.status(400).json({
          message: "Email sudah digunakan",
        });
      }

      const hashedPassword =
        await bcrypt.hash(password, 10);

      const sql = `
        INSERT INTO users
        (name, email, password, role)
        VALUES (?, ?, ?, 'admin')
      `;

      db.query(
        sql,
        [
          name,
          email,
          hashedPassword,
        ],
        (err, result) => {
          if (err) {
            return res
              .status(500)
              .json(err);
          }

          res.json({
            message:
              "Akun admin berhasil dibuat",
          });
        }
      );
    }
  );
};

// GET PROFILE LOGIN
exports.getProfile = (req, res) => {
  const sql = `
    SELECT
      id,
      name,
      email,
      role,
      created_at
    FROM users
    WHERE id=?
  `;

  db.query(
    sql,
    [req.user.id],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (result.length === 0) {
        return res.status(404).json({
          message: "User tidak ditemukan",
        });
      }

      res.json(result[0]);
    }
  );
};

// UPDATE PROFILE
exports.updateProfile = (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({
      message: "Nama wajib diisi",
    });
  }

  const sql = `
    UPDATE users
    SET name=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      name,
      req.user.id,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Profile berhasil diupdate",
      });
    }
  );
};

// UPDATE ROLE USER
exports.updateUserRole = (req, res) => {
  const { role } = req.body;

  const allowedRoles = [
    "user",
    "admin",
    "super_admin",
  ];

  if (!allowedRoles.includes(role)) {
    return res.status(400).json({
      message: "Role tidak valid",
    });
  }

  const sql = `
    UPDATE users
    SET role=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      role,
      req.params.id,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message:
          "Role user berhasil diupdate",
      });
    }
  );
};

// DELETE USER
exports.deleteUser = (req, res) => {
  const userId = req.params.id;

  const deleteCommentsOnUserReports = `
    DELETE comments FROM comments
    JOIN laporan ON comments.laporan_id = laporan.id
    WHERE laporan.user_id = ?
  `;

  db.query(
    deleteCommentsOnUserReports,
    [userId],
    (err) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal menghapus komentar pada laporan user",
          error: err,
        });
      }

      const deleteUserComments = `
        DELETE FROM comments
        WHERE user_id = ?
      `;

      db.query(deleteUserComments, [userId], (err) => {
        if (err) {
          return res.status(500).json({
            message: "Gagal menghapus komentar user",
            error: err,
          });
        }

        const deleteUserReports = `
          DELETE FROM laporan
          WHERE user_id = ?
        `;

        db.query(deleteUserReports, [userId], (err) => {
          if (err) {
            return res.status(500).json({
              message: "Gagal menghapus laporan user",
              error: err,
            });
          }

          const deleteUser = `
            DELETE FROM users
            WHERE id = ?
          `;

          db.query(deleteUser, [userId], (err, result) => {
            if (err) {
              return res.status(500).json({
                message: "Gagal menghapus user",
                error: err,
              });
            }

            if (result.affectedRows === 0) {
              return res.status(404).json({
                message: "User tidak ditemukan",
              });
            }

            res.json({
              message: "User berhasil dihapus",
            });
          });
        });
      });
    }
  );
};