const express = require("express");
const app = express();
const port = 3000;
const {
  createHall,
  disconnect,
  insertAdmin,
  getHallById,
  updateHall,
  getAllHalls,
  deleteHall,
  createMovie,
  getMovieById,
  updateMovie,
  getAllMovies,
  deleteMovie,
  createScreening,
  getScreeningById,
  getAllScreenings,
  updateScreening,
  deleteScreening,
  getScreeningsByHallAndDate,
  getScreeningsByHallId,
  getScreeningsByMovieId,
  getAdminByUsername,
} = require("./lib/database");
const bcrypt = require("bcrypt");
const session = require("express-session");
const path = require("path");
const multer = require("multer");
const { get } = require("http");

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));
app.use(express.static("public"));
app.use(
  session({
    secret: "cinevillage_secret_key",
    resave: false,
    saveUninitialized: false,
  }),
);

// so that prof does not have to run createAdmin.js separately
async function ensureAdminExists() {
  const admin = await getAdminByUsername("admin");

  if (!admin) {
    const passwordHash = await bcrypt.hash("admin3108", 10);

    await insertAdmin({
      username: "admin",
      passwordHash,
    });

    console.log("Default admin created");
  }
}

app.listen(port, async () => {
  console.log(`Server is running on http://localhost:${port}`);
  await ensureAdminExists();
});

app.get("/", (req, res) => {
  res.render("main");
});

// authentication middleware

function auth(req, res, next) {
  if (req.session && req.session.user) {
    next();
  } else {
    res.redirect("/login");
  }
}

// time helper functions
function convertTimeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function convertMinutesToTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function getCurrentTimeString() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function getCurrentDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// ------LOGIN ROUTES------

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const admin = await getAdminByUsername(username);

  if (!admin) {
    return res.render("login", { error: "Invalid username or password" });
  }

  const passwordMatch = await bcrypt.compare(password, admin.passwordHash);

  if (!passwordMatch) {
    return res.render("login", { error: "Invalid username or password" });
  }

  req.session.user = {
    _id: admin._id,
    username: admin.username,
  };

  res.redirect("/admin/dashboard");
});

app.get("/admin/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

// ------ADMIN DASHBOARD------
app.get("/admin/dashboard", auth, async (req, res) => {
  const movies = await getAllMovies();
  const halls = await getAllHalls();
  const screenings = await getAllScreenings();

  const today = getCurrentDateString();

  const totalActiveMovies = movies.length;

  const todayScreenings = screenings.filter(
    (screening) => screening.date === today,
  );
  const totalTodayScreenings = todayScreenings.length;

  const upcomingScreenings = screenings
    .filter((screening) => {
      if (screening.date > today) return true;
      if (
        screening.date === today &&
        screening.startTime >= getCurrentTimeString()
      )
        return true;
      return false;
    })
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    })
    .map((screening) => {
      const hall = halls.find(
        (h) => h._id.toString() === screening.hallId.toString(),
      );
      const movie = movies.find(
        (m) => m._id.toString() === screening.movieId.toString(),
      );

      return {
        ...screening,
        hallName: hall ? hall.name : "Please select a hall",
        movieTitle: movie ? movie.title : "",
      };
    });

  res.render("dashboard", {
    totalActiveMovies,
    totalTodayScreenings,
    upcomingScreenings,
  });
});

// ------HALL MANAGEMENT------
// create a new hall
app.get("/admin/halls/create", auth, (req, res) => {
  res.render("halls/hall_form");
});

app.post("/admin/halls/create", auth, async (req, res) => {
  const { name, rows, cols, status, wheelchairSeats, inactiveSeats } = req.body;

  const wheelchairSeatArray = wheelchairSeats
    ? wheelchairSeats
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const inactiveSeatArray = inactiveSeats
    ? inactiveSeats
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  // Ensure mutual exclusivity: a seat cannot be both wheelchair and inactive
  const cleanWheelchair = wheelchairSeatArray.filter(
    (s) => !inactiveSeatArray.includes(s),
  );

  const hallId = await createHall({
    name,
    rows: parseInt(rows),
    cols: parseInt(cols),
    status,
    wheelchairSeats: cleanWheelchair,
    inactiveSeats: inactiveSeatArray,
  });

  res.redirect(`/admin/halls/${hallId}`);
});

// preview hall
app.get("/admin/halls/:id", auth, async (req, res) => {
  const hall = await getHallById(req.params.id);
  res.render("halls/hall_preview", { hall });
});

// edit hall information
app.get("/admin/halls/:id/edit", auth, async (req, res) => {
  const hall = await getHallById(req.params.id);
  res.render("halls/hall_form", { hall });
});

app.post("/admin/halls/:id/edit", auth, async (req, res) => {
  const { name, rows, cols, status, wheelchairSeats, inactiveSeats } = req.body;
  const hallId = req.params.id;
  const hall = await getHallById(hallId);

  const wheelchairSeatArray = wheelchairSeats
    ? wheelchairSeats
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const inactiveSeatArray = inactiveSeats
    ? inactiveSeats
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  // Ensure mutual exclusivity
  const cleanWheelchair = wheelchairSeatArray.filter(
    (s) => !inactiveSeatArray.includes(s),
  );

  if (status === "Under Maintenance" && hall.status !== "Under Maintenance") {
    const screenings = await getScreeningsByHallId(hallId);
    const today = new Date().toISOString().split("T")[0];
    const currentTime = getCurrentTimeString();

    const hasFutureScreenings = screenings.some((screening) => {
      if (screening.date > today) return true;
      if (screening.date === today && screening.startTime >= currentTime)
        return true;
      return false;
    });

    if (hasFutureScreenings) {
      return res.render("halls/hall_form", {
        hall: {
          ...hall,
          name,
          rows,
          cols,
          status,
          wheelchairSeats: cleanWheelchair,
          inactiveSeats: inactiveSeatArray,
        },
        error:
          "Cannot set hall to Under Maintenance because it has future screenings scheduled. Please reschedule or delete those screenings first.",
      });
    }
  }

  await updateHall(req.params.id, {
    name,
    rows: parseInt(rows),
    cols: parseInt(cols),
    wheelchairSeats: cleanWheelchair,
    inactiveSeats: inactiveSeatArray,
    status,
  });

  res.redirect(`/admin/halls/${req.params.id}`);
});

// delete hall
app.get("/admin/halls/:id/delete", auth, async (req, res) => {
  await deleteHall(req.params.id);
  res.redirect("/admin/halls");
});

// list halls
app.get("/admin/halls", auth, async (req, res) => {
  const halls = await getAllHalls();
  res.render("halls/hall_list", { halls });
});

// ------MOVIE MANAGEMENT------
// create movie
app.get("/admin/movies/create", auth, (req, res) => {
  res.render("movies/movie_form");
});

app.post(
  "/admin/movies/create",
  auth,
  upload.single("poster"),
  async (req, res) => {
    const { title, genre, synopsis, cast, subtitles, language, duration } =
      req.body;

    await createMovie({
      title,
      poster: req.file ? req.file.filename : "",
      genre: Array.isArray(genre) ? genre : genre ? [genre] : [],
      synopsis,
      cast: cast
        .split(",")
        .map((actor) => actor.trim())
        .filter((actor) => actor !== ""),
      subtitles: subtitles
        .split(",")
        .map((sub) => sub.trim())
        .filter((sub) => sub !== ""),
      language,
      duration: parseInt(duration),
    });

    res.redirect("/admin/movies");
  },
);

// preview movie information
app.get("/admin/movies/:id", auth, async (req, res) => {
  const movie = await getMovieById(req.params.id);
  res.render("movies/movie_details", { movie });
});

// edit movie
app.get("/admin/movies/:id/edit", auth, async (req, res) => {
  const movie = await getMovieById(req.params.id);
  res.render("movies/movie_form", { movie });
});

app.post(
  "/admin/movies/:id/edit",
  auth,
  upload.single("poster"),
  async (req, res) => {
    const { title, genre, synopsis, cast, subtitles, language, duration } =
      req.body;
    const oldMovie = await getMovieById(req.params.id);

    await updateMovie(req.params.id, {
      title,
      poster: req.file ? req.file.filename : oldMovie.poster,
      genre: Array.isArray(genre) ? genre : genre ? [genre] : [],
      synopsis,
      cast: cast
        .split(",")
        .map((actor) => actor.trim())
        .filter((actor) => actor !== ""),
      subtitles: subtitles
        .split(",")
        .map((sub) => sub.trim())
        .filter((sub) => sub !== ""),
      language,
      duration: parseInt(duration),
    });

    res.redirect(`/admin/movies/${req.params.id}`);
  },
);

// delete movie
app.get("/admin/movies/:id/delete", auth, async (req, res) => {
  const movieId = req.params.id;
  const screenings = await getScreeningsByMovieId(movieId);
  const today = new Date().toISOString().split("T")[0];
  const currentTime = getCurrentTimeString();

  const hasFutureScreenings = screenings.some((screening) => {
    if (screening.date > today) return true;
    if (screening.date === today && screening.startTime >= currentTime)
      return true;
    return false;
  });

  if (hasFutureScreenings) {
    const movies = await getAllMovies();
    return res.render("movies/movie_list", {
      movies,
      error:
        "Cannot delete movie because it has future screenings scheduled. Please reschedule or delete those screenings first.",
    });
  }

  await deleteMovie(movieId);
  res.redirect("/admin/movies");
});

// list movies
app.get("/admin/movies", auth, async (req, res) => {
  const movies = await getAllMovies();
  res.render("movies/movie_list", { movies });
});

// ------SCREENING MANAGEMENT------
// create screening
app.get("/admin/screenings/create", auth, async (req, res) => {
  const halls = await getAllHalls();
  const movies = await getAllMovies();
  res.render("screenings/screening_form", { halls, movies });
});

app.post("/admin/screenings/create", auth, async (req, res) => {
  const { hallId, movieId, date, startTime } = req.body;
  const screeningId = req.params.id;

  const halls = await getAllHalls();
  const movies = await getAllMovies();

  const hall = await getHallById(hallId);
  const movie = await getMovieById(movieId);

  // checking for valid date and time (not in the past)
  const today = new Date().toISOString().split("T")[0];
  const currentTime = getCurrentTimeString();

  if (date < today || (date === today && startTime < currentTime)) {
    return res.render("screenings/screening_form", {
      halls,
      movies,
      screening: {
        hallId,
        movieId,
        date,
        startTime,
      },
      error: "Cannot schedule a screening in the past.",
    });
  }

  // checking for valid hall and movie selection
  if (!hall || !movie) {
    return res.render("screenings/screening_form", {
      halls,
      movies,
      error: "Invalid hall or movie selection",
    });
  }

  if (hall.status === "Under Maintenance") {
    return res.render("screenings/screening_form", {
      halls,
      movies,
      error: "Selected hall is under maintenance",
    });
  }

  // checking for overlapping screenings
  const startMinutes = convertTimeToMinutes(startTime);
  const endMinutes = startMinutes + movie.duration;
  const endTime = convertMinutesToTime(endMinutes);

  const existingScreenings = await getScreeningsByHallAndDate(hallId, date);

  for (const screening of existingScreenings) {
    const screeningStartMinutes = convertTimeToMinutes(screening.startTime);
    const screeningEndMinutes = convertTimeToMinutes(screening.endTime);
    if (
      startMinutes < screeningEndMinutes &&
      endMinutes > screeningStartMinutes
    ) {
      return res.render("screenings/screening_form", {
        halls,
        movies,
        error: "Overlapping screenings found",
      });
    }
  }

  await createScreening({
    hallId,
    movieId,
    date,
    startTime,
    endTime,
  });

  res.redirect("/admin/screenings");
});

// list screenings
app.get("/admin/screenings", auth, async (req, res) => {
  const screenings = await getAllScreenings();
  const halls = await getAllHalls();
  const movies = await getAllMovies();

  // enrich screening data with hall and movie details
  const enrichedScreenings = screenings.map((screening) => {
    const hall = halls.find(
      (h) => h._id.toString() === screening.hallId.toString(),
    );
    const movie = movies.find(
      (m) => m._id.toString() === screening.movieId.toString(),
    );
    return {
      ...screening,
      hallName: hall ? hall.name : "Unknown Hall",
      movieTitle: movie ? movie.title : "Unknown Movie",
    };
  });

  const groupedScreenings = {};

  enrichedScreenings.forEach((screening) => {
    if (!groupedScreenings[screening.date]) {
      groupedScreenings[screening.date] = [];
    }
    groupedScreenings[screening.date].push(screening);
  });

  Object.keys(groupedScreenings).forEach((date) => {
    groupedScreenings[date].sort((a, b) => {
      a.startTime.localeCompare(b.startTime);
    });
  });

  res.render("screenings/screening_list", { groupedScreenings });
});

// preview screening details
app.get("/admin/screenings/:id", auth, async (req, res) => {
  const screening = await getScreeningById(req.params.id);
  const hall = await getHallById(screening.hallId);
  const movie = await getMovieById(screening.movieId);

  res.render("screenings/screening_details", {
    screening,
    hallName: hall ? hall.name : "Unknown Hall",
    movieTitle: movie ? movie.title : "Unknown Movie",
  });
});

// delete screening
app.get("/admin/screenings/:id/delete", auth, async (req, res) => {
  await deleteScreening(req.params.id);
  res.redirect("/admin/screenings");
});

// edit screening
app.get("/admin/screenings/:id/edit", auth, async (req, res) => {
  const screening = await getScreeningById(req.params.id);
  const halls = await getAllHalls();
  const movies = await getAllMovies();

  res.render("screenings/screening_form", {
    screening,
    halls,
    movies,
  });
});

app.post("/admin/screenings/:id/edit", auth, async (req, res) => {
  const { hallId, movieId, date, startTime } = req.body;
  const screeningId = req.params.id;

  const halls = await getAllHalls();
  const movies = await getAllMovies();

  const hall = await getHallById(hallId);
  const movie = await getMovieById(movieId);

  // checking for valid hall and movie selection

  if (!hall || !movie) {
    return res.render("screenings/screening_form", {
      screening: {
        _id: screeningId,
        hallId,
        movieId,
        date,
        startTime,
      },
      halls,
      movies,
      error: "Invalid hall or movie selection",
    });
  }

  if (hall.status === "Under Maintenance") {
    return res.render("screenings/screening_form", {
      screening: {
        _id: screeningId,
        hallId,
        movieId,
        date,
        startTime,
      },
      halls,
      movies,
      error: "Selected hall is under maintenance",
    });
  }

  // checking for valid date and time (not in the past)
  const today = new Date().toISOString().split("T")[0];
  const currentTime = getCurrentTimeString();

  if (date < today || (date === today && startTime < currentTime)) {
    return res.render("screenings/screening_form", {
      screening: {
        _id: screeningId,
        hallId,
        movieId,
        date,
        startTime,
      },
      halls,
      movies,
      error: "Cannot schedule a screening in the past.",
    });
  }

  // checking for overlapping screenings
  const startMinutes = convertTimeToMinutes(startTime);
  const endMinutes = startMinutes + movie.duration;
  const endTime = convertMinutesToTime(endMinutes);

  const existingScreenings = await getScreeningsByHallAndDate(hallId, date);

  for (const screening of existingScreenings) {
    if (screening._id.toString() === screeningId) {
      continue;
    }

    const screeningStartMinutes = convertTimeToMinutes(screening.startTime);
    const screeningEndMinutes = convertTimeToMinutes(screening.endTime);

    if (
      startMinutes < screeningEndMinutes &&
      endMinutes > screeningStartMinutes
    ) {
      return res.render("screenings/screening_form", {
        screening: {
          _id: screeningId,
          hallId,
          movieId,
          date,
          startTime,
          endTime,
        },
        halls,
        movies,
        error: "Overlapping screenings found",
      });
    }
  }

  await updateScreening(screeningId, {
    hallId,
    movieId,
    date,
    startTime,
    endTime,
  });

  res.redirect(`/admin/screenings/${screeningId}`);
});
