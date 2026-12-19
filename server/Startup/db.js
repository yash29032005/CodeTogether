const mongoose = require("mongoose");

// The old schema had a unique index on `name`, so two different accounts
// could not share a display name (Google OAuth failed with E11000 duplicate
// key on name_1). Names are not unique anymore; drop the legacy index once
// at startup. Safe to run repeatedly: a missing index is ignored.
async function dropLegacyNameIndex() {
  try {
    const { User } = require("../Model/user.model");
    await User.collection.dropIndex("name_1");
    console.log("Dropped legacy unique index name_1 on users");
  } catch (error) {
    if (error.codeName !== "IndexNotFound" && error.code !== 27) {
      console.error("Legacy name index cleanup error:", error.message);
    }
  }
}

function connectToDB() {
  try {
    mongoose
      .connect(process.env.MONGO_URL)
      .then(async () => {
        console.log("MongoDB connected successfully");
        await dropLegacyNameIndex();
      })
      .catch((err) => {
        console.log("MongoDB error", err);
      });
  } catch (error) {
    console.log("Unexpected Error", error);
  }
}

module.exports = connectToDB;
