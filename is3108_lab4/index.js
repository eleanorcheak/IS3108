//index.js
const express = require("express");
const bodyParser = require("body-parser");
const customersRoutes = require("./routes/customers.routes");
const app = express();
app.set("json spaces", 2);
const port = 3000;
// Use bodyParser middleware to parse form data
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.set("view engine", "ejs");
//since there's only 1 route for the root path,
//we will just put it here
app.get("/", (req, res) => {
  res.render("main");
});
app.use("/customers", customersRoutes);
app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});

// /api/customers
const apiCustomersRoutes = require("./routes/api_customers.routes");
app.use("/api/customers", apiCustomersRoutes);

// get /api/customers/:id
app.get("/api/customers/:id", apiCustomersRoutes);

// delete /api/customers/:id
app.delete("/api/customers/:id", apiCustomersRoutes);

// post /api/customers
app.post("/api/customers", apiCustomersRoutes);

// post /api/customers/:id/contacts
app.post("/api/customers/:id/contacts", apiCustomersRoutes);

// delete /api/customers/:id/contacts
app.delete("/api/customers/:id/contacts", apiCustomersRoutes);

// put /api/customers/:id
app.put("/api/customers/:id", apiCustomersRoutes);

// delete /api/customers/:id/fields
app.delete("/api/customers/:id/fields", apiCustomersRoutes);
