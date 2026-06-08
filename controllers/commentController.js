const db = require("../config/db");

// GET komentar
exports.getComments = (req, res) => {
  const sql = `
    SELECT 
      comments.*,
      users.name AS user_name
    FROM comments
    JOIN users
    ON comments.user_id = users.id
    WHERE laporan_id=?
    ORDER BY comments.created_at DESC
  `;

  db.query(
    sql,
    [req.params.laporan_id],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json(result);
    }
  );
};

// CREATE komentar
exports.createComment = (req, res) => {
  const { laporan_id, comment } =
    req.body;

  const sql = `
    INSERT INTO comments
    (laporan_id, user_id, comment)
    VALUES (?, ?, ?)
  `;

  db.query(
    sql,
    [
      laporan_id,
      req.user.id,
      comment,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message:
          "Komentar berhasil ditambahkan",
      });
    }
  );
};