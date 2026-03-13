const { MongoClient, ObjectId } = require("mongodb");

let client = null;

let collectionHalls = null;
let collectionMovies = null;
let collectionScreenings = null;
let adminsCollection = null;

async function initDBIfNecessary() {
  if (!client) {
    client = await MongoClient.connect("mongodb://localhost:27017");
    const db = client.db("cinevillage");
    collectionHalls = db.collection("halls");
    collectionMovies = db.collection("movies");
    collectionScreenings = db.collection("screenings");
    adminsCollection = db.collection("admins");
  }
}

async function disconnect() {
  if (client) {
    await client.close();
    client = null;
  }
}

// login functions

async function insertAdmin(admin) {
  await initDBIfNecessary();
  admin.createdAt = new Date();
  return adminsCollection.insertOne(admin);
}

async function getAdminByUsername(username) {
  await initDBIfNecessary();
  return adminsCollection.findOne({ username });
}

// hall functions

async function createHall(hall) {
  await initDBIfNecessary();
  hall.created = new Date();
  const result = await collectionHalls.insertOne(hall);
  return result.insertedId;
}

async function getHallById(id) {
  await initDBIfNecessary();
  return await collectionHalls.findOne({ _id: new ObjectId(id) });
}

async function updateHall(id, updatedHall) {
  await initDBIfNecessary();
  await collectionHalls.updateOne(
    { _id: new ObjectId(id) },
    { $set: updatedHall },
  );
}

async function getAllHalls() {
  await initDBIfNecessary();
  return await collectionHalls.find().toArray();
}

async function deleteHall(id) {
  await initDBIfNecessary();
  await collectionHalls.deleteOne({ _id: new ObjectId(id) });
}

// movie functions

async function createMovie(movie) {
  await initDBIfNecessary();
  movie.created = new Date();
  const result = await collectionMovies.insertOne(movie);
  return result.insertedId;
}

async function getMovieById(id) {
  await initDBIfNecessary();
  return await collectionMovies.findOne({ _id: new ObjectId(id) });
}

async function updateMovie(id, updatedMovie) {
  await initDBIfNecessary();
  await collectionMovies.updateOne(
    { _id: new ObjectId(id) },
    { $set: updatedMovie },
  );
}

async function getAllMovies() {
  await initDBIfNecessary();
  return await collectionMovies.find().toArray();
}

async function deleteMovie(id) {
  await initDBIfNecessary();
  await collectionMovies.deleteOne({ _id: new ObjectId(id) });
}

// screening functions
async function createScreening(screening) {
  await initDBIfNecessary();
  screening.created = new Date();
  screening.hallId = new ObjectId(screening.hallId);
  screening.movieId = new ObjectId(screening.movieId);
  const result = await collectionScreenings.insertOne(screening);
  return result.insertedId;
}

async function getScreeningById(id) {
  await initDBIfNecessary();
  return await collectionScreenings.findOne({ _id: new ObjectId(id) });
}

async function getAllScreenings() {
  await initDBIfNecessary();
  return await collectionScreenings
    .find()
    .sort({ date: 1, startTime: 1 })
    .toArray();
}

async function updateScreening(id, updatedScreening) {
  await initDBIfNecessary();
  await collectionScreenings.updateOne(
    { _id: new ObjectId(id) },
    { $set: updatedScreening },
  );
}

async function deleteScreening(id) {
  await initDBIfNecessary();
  await collectionScreenings.deleteOne({ _id: new ObjectId(id) });
}

async function getScreeningsByHallAndDate(hallId, date) {
  await initDBIfNecessary();
  return await collectionScreenings
    .find({
      hallId: new ObjectId(hallId),
      date: date,
    })
    .toArray();
}

async function getScreeningsByHallId(hallId) {
  await initDBIfNecessary();
  return await collectionScreenings
    .find({
      hallId: new ObjectId(hallId),
    })
    .toArray();
}

async function getScreeningsByMovieId(movieId) {
  await initDBIfNecessary();
  return await collectionScreenings
    .find({
      movieId: new ObjectId(movieId),
    })
    .toArray();
}

module.exports = {
  createHall,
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
  insertAdmin,
  getAdminByUsername,
  disconnect,
};
