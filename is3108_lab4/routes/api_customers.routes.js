//./routes/api_customers.routes.js
const express = require("express");
const router = express.Router();
const {
  getAllCustomersHandlerJSON,
  getCustomerByIdHandlerJSON,
  deleteCustomerByIdHandlerJSON,
  addACustomerJSON,
  updateCustomerByIdHandlerJSON,
  addAContactToCustomerJSON,
  deleteAContactFromCustomerJSON,
  deleteAFieldFromCustomerJSON,
} = require("../handlers/api_customers.handlers");
router.get("/", getAllCustomersHandlerJSON);
router.get("/:id", getCustomerByIdHandlerJSON);
router.delete("/:id", deleteCustomerByIdHandlerJSON);
router.post("/", addACustomerJSON);
router.put("/:id", updateCustomerByIdHandlerJSON);
router.post("/:id/contacts", addAContactToCustomerJSON);
router.delete("/:id/contacts", deleteAContactFromCustomerJSON);
router.delete("/:id/fields", deleteAFieldFromCustomerJSON);
module.exports = router;
