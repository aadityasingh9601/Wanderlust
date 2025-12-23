const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
let asyncWrap = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/user.js");

//SignUp.
router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(asyncWrap(userController.postSignup));

//Login.
router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.postLogin
  );

router.get("/logout", userController.logout);

module.exports = router;
