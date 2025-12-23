const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
let MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
  mongoose.connect(MONGO_URL);
}

main()
  .then(() => {
    console.log("connection successful");
  })
  .catch((err) => {
    console.log(err);
  });

const initDB = async () => {
  await Listing.deleteMany({}); //To delete the previous data from the collection.
  //Creates our new object that have older data plus our new parameter.
  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: "663e0cd9ddebff774a521384",
  }));
  await Listing.insertMany(initData.data); //To insert the sample data into our collection.
  console.log("Data was initialized");
};

initDB();
