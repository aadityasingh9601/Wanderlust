const express = require("express");
const router = express.Router({ mergeParams: true });

const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
let asyncWrap = require("../utils/wrapAsync.js");
let ExpressError = require("../utils/ExpressError.js");
let { reviewSchema } = require("../schema.js");
const { isLoggedIn, isAuthor } = require("../middleware.js");
const reviewController = require("../controllers/review.js");

const validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    console.log(error);
    throw new ExpressError(400, error);
  } else {
    next();
  }
};

//REVIEWS.
//POST REVIEW ROUTE.
router.post(
  "/",
  isLoggedIn,
  validateReview,
  asyncWrap(reviewController.postReview)
);

//DELETE REVIEW ROUTE.
router.delete(
  "/:reviewId",
  isLoggedIn,
  isAuthor,
  asyncWrap(reviewController.deleteReview)
);

module.exports = router;
