const express = require("express");
const router = express.Router();
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

const Listing = require("../models/listing.js");
let asyncWrap = require("../utils/wrapAsync.js");
let ExpressError = require("../utils/ExpressError.js");
let { listingSchema } = require("../schema.js");
let { isLoggedIn, isOwner } = require("../middleware.js");
const listingController = require("../controllers/listing.js");

//Creating our middleware function to use it again&again to
//validate our listing easily, instead of writing code to validate again and again.
const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    console.log(error);
    throw new ExpressError(400, error);
  } else {
    next();
  }
};

router
  .route("/")
  .get(listingController.index) //INDEX ROUTE.
  .post(
    validateListing,
    upload.single("listing[image]"),
    asyncWrap(listingController.createListing)
  ); //CREATE ROUTE.

//NEW ROUTE.
router.get("/new", isLoggedIn, listingController.newListing);

router
  .route("/:id")
  .get(asyncWrap(listingController.showListing)) //SHOW ROUTE.
  .put(
    upload.single("listing[image]"),
    validateListing,
    isLoggedIn,
    isOwner,
    asyncWrap(listingController.updateListing) //UPDATE ROUTE.
  )
  .delete(isLoggedIn, isOwner, asyncWrap(listingController.deleteListing)); //DELETE ROUTE.

//EDIT ROUTE.
router.get("/:id/edit", isLoggedIn, asyncWrap(listingController.editListing));

module.exports = router;
