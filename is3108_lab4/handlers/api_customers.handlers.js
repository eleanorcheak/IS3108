const {
  getAllCustomers,
  getCustomerById,
  deleteCustomer,
  insertCustomer,
  addContact,
  updateCustomer,
  updateContacts,
  updateFields,
} = require("../lib/database");

const getAllCustomersHandlerJSON = async (req, res) => {
  const customers = await getAllCustomers();
  res.json(customers);
};

const getCustomerByIdHandlerJSON = async (req, res) => {
  const customerId = req.params.id;
  const customer = await getCustomerById(customerId);
  if (customer) {
    res.json(customer);
  } else {
    res.status(404).json({ error: "Customer not found" });
  }
};

const deleteCustomerByIdHandlerJSON = async (req, res) => {
  const customerId = req.params.id;
  // should check if customer exists, if doesnt exist return 404, if exists return 204 with no content and delete
  const customer = await getCustomerById(customerId);
  if (!customer) {
    return res.status(404).json({ error: "Customer not found" });
  }
  await deleteCustomer(customerId);
  res.status(204).send();
};

const addACustomerJSON = async (req, res) => {
  const { name, gender, dob } = req.body;

  const newCustomer = {
    name,
    gender,
    dob,
    created: new Date(),
  };

  const result = await insertCustomer(newCustomer);
  res.json(result);
};

const updateCustomerByIdHandlerJSON = async (req, res) => {
  const customerId = req.params.id;
  const customer = await getCustomerById(customerId);

  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  const updateData = {};
  if (Object.prototype.hasOwnProperty.call(req.body, "name")) {
    updateData.name = req.body.name;
  }
  if (Object.prototype.hasOwnProperty.call(req.body, "gender")) {
    updateData.gender = req.body.gender;
  }
  if (Object.prototype.hasOwnProperty.call(req.body, "dob")) {
    updateData.dob = req.body.dob ? new Date(req.body.dob) : req.body.dob;
  }

  await updateCustomer(customerId, updateData);
  return res.status(204).send();
};

const addAContactToCustomerJSON = async (req, res) => {
  const customerId = req.params.id;
  const contactData = req.body;

  if (!contactData || Object.keys(contactData).length === 0) {
    return res.status(400).json({ message: "No contact supplied" });
  }

  const customer = await getCustomerById(req.params.id);
  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  await addContact(customerId, contactData);

  const updatedCustomer = await getCustomerById(customerId);
  return res.status(200).json(updatedCustomer);
}; //end addAContactToCustomerJSON

const deleteAContactFromCustomerJSON = async (req, res) => {
  const customerId = req.params.id;
  const { phone, email } = req.query;
  if (!phone && !email) {
    res.status(400).json({ message: "No contact data" });
    return;
  }
  const customer = await getCustomerById(req.params.id);
  if (!customer) {
    res.status(404).json({ message: "Customer not found" });
    return;
  }
  const { contacts } = customer;
  if (!contacts) {
    res.status(404).json({ message: "Contact not found" });
    return;
  }
  let newContacts = contacts;
  if (phone) {
    newContacts = contacts.filter((contact) => {
      if (contact.phone) {
        return contact.phone.toLowerCase() !== phone.toLowerCase();
      } else {
        return true;
      }
    });
    if (contacts.length === newContacts.length) {
      res.status(404).json({ message: "Contact not found" });
      return;
    }
  } else if (email) {
    newContacts = contacts.filter((contact) => {
      if (contact.email) {
        return contact.email.toLowerCase() !== email.toLowerCase();
      } else {
        return true;
      }
    });
    if (contacts.length === newContacts.length) {
      res.status(404).json({ message: "Contact not found" });
      return;
    }
  }
  //update the contacts of the customer
  try {
    await updateContacts(customerId, newContacts);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: "Failed to delete contact" });
  }
}; //end deleteAContactFromCustomerJSON

const deleteAFieldFromCustomerJSON = async (req, res) => {
  const customerId = req.params.id;
  const { field, value } = req.query;

  const customer = await getCustomerById(customerId);
  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  const { fields } = customer;
  if (!Array.isArray(fields)) {
    return res.status(404).json({ message: "Field not found" });
  }

  const newFields = fields.filter((entry) => {
    if (!entry || typeof entry !== "object") {
      return true;
    }
    return !(entry.field === field && String(entry.value) === String(value));
  });

  if (newFields.length === fields.length) {
    return res.status(404).json({ message: "Field not found" });
  }

  await updateFields(customerId, newFields);
  return res.status(204).send();
};

module.exports = {
  getAllCustomersHandlerJSON,
  getCustomerByIdHandlerJSON,
  deleteCustomerByIdHandlerJSON,
  addACustomerJSON,
  updateCustomerByIdHandlerJSON,
  addAContactToCustomerJSON,
  deleteAContactFromCustomerJSON,
  deleteAFieldFromCustomerJSON,
};
