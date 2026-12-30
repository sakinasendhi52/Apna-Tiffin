import { body } from "express-validator";

export const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must contain 2 to 50 characters."),

  body("email")
    .optional({ values: "falsy" })
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .normalizeEmail(),

  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^\+?[1-9]\d{7,14}$/)
    .withMessage(
      "Please enter a valid phone number with country code."
    ),

  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters."),

  body("role")
    .optional()
    .isIn(["customer", "provider"])
    .withMessage("Role must be customer or provider."),

  body().custom((value) => {
    if (!value.email && !value.phone) {
      throw new Error(
        "Please provide at least an email address or phone number."
      );
    }

    return true;
  }),
];

export const loginValidation = [
  body("identifier")
    .trim()
    .notEmpty()
    .withMessage("Email or mobile number is required."),

  body("password")
    .notEmpty()
    .withMessage("Password is required."),
];