const multer = require("multer");
const cloudinary = require("../config/cloudinary");

const { CloudinaryStorage } = require("multer-storage-cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "kyc-documents",

    allowed_formats: [
      "jpg",
      "jpeg",
      "png",
      "pdf",
    ],
  },
});

const upload = multer({ storage });

module.exports = upload;