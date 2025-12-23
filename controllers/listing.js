const { model } = require("mongoose");
const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
//It means we're using our geocoding from services from our library.
const mapToken = process.env.MAP_TOKEN;
//Creating our client.
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
  const listings = await Listing.find();
  res.render("listings/index.ejs", { listings });
};

module.exports.newListing = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for doesn't exists!");
    res.redirect("/listings");
  }
  //console.log(listing);
  res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
  //Forward geocoding here to convert our location into our cordinates.
  let response = await geocodingClient
    .forwardGeocode({
      query: req.body.listing.location,
      limit: 1,
    })
    .send();

  let url = req.file.path;
  let filename = req.file.filename;
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id; //It'll create our owner for our listing,as we create a new listing.
  newListing.image = { url, filename };
  newListing.geometry = response.body.features[0].geometry;
  newListing.priceAfterTax = newListing.price + newListing.price * 0.18;
  await newListing.save();
  req.flash("success", "New listing added!");
  res.redirect("/listings");
};

module.exports.editListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you requested for doesn't exists.");
    res.redirect("/listings");
  }
  //Here, mam said to do this, but i don't really think that it's necessary at all.
  let orignalImgUrl = listing.image.url;
  orignalImgUrl = orignalImgUrl.replace(
    "/upload",
    "/upload/c_fill,h_200,w_300"
  );
  res.render("listings/edit.ejs", { listing, orignalImgUrl });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    let price = req.body.listing.price;
    listing.priceAfterTax = price + price * 0.18;
    await listing.save();
  }
  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  //Jse hi findByIdAndDelete trigger hoga vo findOneAndDelete ko trigger krega aur
  //uske trigger hote hi middleware execute hojayega aur listing ke jitne bhi reviews
  //h vo bhi delete ho jayenge.
  console.log(deletedListing);
  req.flash("success", "Deleted successfully!");
  res.redirect("/listings");
};
