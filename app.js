const express = require("express");
const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const path = require("path");

const app = express();
app.use(express.json());

const dbPath = path.join(__dirname, "moviesData.db");
let db = null;

const initializeDBAndServer = async () => {
  try {
    db = await open({ filename: dbPath, driver: sqlite3.Database });
    app.listen(3000, () => {
      console.log("Server Running at http://localhost:3000/");
    });
  } catch (e) {
    console.log(`DB Error: ${e.message}`);
    process.exit(1);
  }
};

initializeDBAndServer();

// API 1 - GET all movie names
app.get("/movies/", async (request, response) => {
  const query = `
    SELECT
      movie_name AS movieName
    FROM movie;
  `;
  const movies = await db.all(query);
  response.send(movies);
});

// API 2 - POST create a movie
app.post("/movies/", async (request, response) => {
  const { directorId, movieName, leadActor } = request.body;
  const query = `
    INSERT INTO movie (director_id, movie_name, lead_actor)
    VALUES (
      ${directorId},
      '${movieName}',
      '${leadActor}'
    );
  `;
  await db.run(query);
  response.send("Movie Successfully Added");
});

// API 3 - GET movie by ID
app.get("/movies/:movieId/", async (request, response) => {
  const { movieId } = request.params;
  const query = `
    SELECT
      movie_id AS movieId,
      director_id AS directorId,
      movie_name AS movieName,
      lead_actor AS leadActor
    FROM movie
    WHERE movie_id = ${movieId};
  `;
  const movie = await db.get(query);
  response.send(movie);
});

// API 4 - PUT update movie by ID
app.put("/movies/:movieId/", async (request, response) => {
  const { movieId } = request.params;
  const { directorId, movieName, leadActor } = request.body;
  const query = `
    UPDATE movie
    SET
      director_id = ${directorId},
      movie_name = '${movieName}',
      lead_actor = '${leadActor}'
    WHERE movie_id = ${movieId};
  `;
  await db.run(query);
  response.send("Movie Details Updated");
});

// API 5 - DELETE movie by ID
app.delete("/movies/:movieId/", async (request, response) => {
  const { movieId } = request.params;
  const query = `
    DELETE FROM movie
    WHERE movie_id = ${movieId};
  `;
  await db.run(query);
  response.send("Movie Removed");
});

// API 6 - GET all directors
app.get("/directors/", async (request, response) => {
  const query = `
    SELECT
      director_id AS directorId,
      director_name AS directorName
    FROM director;
  `;
  const directors = await db.all(query);
  response.send(directors);
});

// API 7 - GET all movies by a specific director
app.get("/directors/:directorId/movies/", async (request, response) => {
  const { directorId } = request.params;
  const query = `
    SELECT
      movie_name AS movieName
    FROM movie
    WHERE director_id = ${directorId};
  `;
  const movies = await db.all(query);
  response.send(movies);
});

module.exports = app;
