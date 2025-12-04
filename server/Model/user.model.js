const mongoose = require("mongoose");
const Joi = require("joi");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
    min: 6,
  },
});

const User = mongoose.model("Users", userSchema);

function validateSignup(data) {
  const Schema = {
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().required().min(6),
  };
  return Joi.object(Schema).validate(data);
}

function validateLogin(data) {
  const Schema = {
    email: Joi.string().email().required(),
    password: Joi.string().required().min(6),
  };
  return Joi.object(Schema).validate(data);
}

module.exports = {
  User: User,
  validateSignup: validateSignup,
  validateLogin: validateLogin,
};
