const express =
  require("express");

const cors =
  require("cors");

require("dotenv").config();

const app = express();

// ==========================
// ROUTES
// ==========================

const authRoutes =
  require(
    "./routes/authRoutes"
  );

const laporanRoutes =
  require(
    "./routes/laporanRoutes"
  );

const commentRoutes =
  require(
    "./routes/commentRoutes"
  );

const userRoutes =
  require(
    "./routes/userRoutes"
  );

const categoryRoutes =
  require(
    "./routes/categoryRoutes"
  );

// ==========================
// MIDDLEWARE
// ==========================

const verifyToken =
  require(
    "./middleware/authMiddleware"
  );

const roleMiddleware =
  require(
    "./middleware/roleMiddleware"
  );

app.use(cors());

app.use(express.json());

// ==========================
// STATIC FILE
// ==========================

app.use(
  "/uploads",
  express.static("uploads")
);

// ==========================
// API ROUTES
// ==========================

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/laporan",
  laporanRoutes
);

app.use(
  "/api/comments",
  commentRoutes
);

app.use(
  "/api/users",
  userRoutes
);

app.use(
  "/api/categories",
  categoryRoutes
);

// ==========================
// HOME
// ==========================

app.get(
  "/",
  (req, res) => {

    res.send(
      "API berjalan 🚀"
    );
  }
);

// ==========================
// PROFILE TEST
// ==========================

app.get(
  "/api/profile",
  verifyToken,
  (req, res) => {

    res.json({
      message:
        "Profile berhasil diakses",
      user: req.user,
    });
  }
);

// ==========================
// ADMIN TEST
// ==========================

app.get(
  "/api/admin",
  verifyToken,
  roleMiddleware(
    "admin",
    "super_admin"
  ),
  (req, res) => {

    res.json({
      message:
        "Selamat datang admin",
    });
  }
);

// ==========================
// RUN SERVER
// ==========================

const PORT =
  process.env.PORT || 5000;

app.listen(
  PORT,
  () => {

    console.log(
      `Server running on port ${PORT}`
    );
  }
);