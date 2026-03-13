// import MongoClient class from mongodb package
const { MongoClient } = require("mongodb");
const { ObjectId } = require("mongodb");

// create client variable to determine whether we are connected to the database
let client = null;

//this is the collection object for querying the
//customers collection in the database
let collectionCustomers = null;

function toObjectId(customerId) {
  if (!ObjectId.isValid(customerId)) {
    return null;
  }
  return ObjectId.createFromHexString(customerId);
}

//function to connect to db and get the collection object
// called each time we execute query from MongoDB
async function initDBIfNecessary() {
  if (!client) {
    //only connect to the database if we are not already connected
    client = await MongoClient.connect("mongodb://localhost:27017");

    const db = client.db("crm");
    collectionCustomers = db.collection("customers");
  }
} // end initDBIfNecessary

// functions to perform database operations
//function to disconnect from the database
async function disconnect() {
  if (client) {
    await client.close();
    client = null;
    collectionCustomers = null;
  }
} //end disconnect

// insert new customer into database
async function insertCustomer(customer) {
  await initDBIfNecessary();
  customer.created = new Date();
  const result = await collectionCustomers.insertOne(customer);
  customer._id = result.insertedId.toString();

  return customer;
}

// return list of all customers
async function getAllCustomers() {
  await initDBIfNecessary();
  return collectionCustomers.find().toArray();
}

// delete customer record
async function deleteCustomer(customerId) {
  await initDBIfNecessary();

  const objectId = toObjectId(customerId);
  if (!objectId) {
    return false;
  }

  const result = await collectionCustomers.deleteOne({
    _id: objectId,
  });

  return result.deletedCount > 0;
}

// get customer record by id
async function getCustomerById(customerId) {
  await initDBIfNecessary();

  const objectId = toObjectId(customerId);
  if (!objectId) {
    return null;
  }

  return collectionCustomers.findOne({
    _id: objectId,
  });
} //end getCustomerById

// update customer record
async function updateCustomer(customerId, customer) {
  await initDBIfNecessary();

  const objectId = toObjectId(customerId);
  if (!objectId) {
    return false;
  }

  const updatePayload = {};
  if (Object.prototype.hasOwnProperty.call(customer, "name")) {
    updatePayload.name = customer.name;
  }
  if (Object.prototype.hasOwnProperty.call(customer, "gender")) {
    updatePayload.gender = customer.gender;
  }
  if (Object.prototype.hasOwnProperty.call(customer, "dob")) {
    updatePayload.dob = customer.dob;
  }

  if (Object.keys(updatePayload).length === 0) {
    return true;
  }

  const result = await collectionCustomers.updateOne(
    {
      _id: objectId,
    },
    {
      $set: updatePayload,
    },
  );

  return result.matchedCount > 0;
} //end updateCustomer

//return true if the contact was added successfully
//return false if the contact already exists
async function addContact(customerId, contact) {
  await initDBIfNecessary();

  const objectId = toObjectId(customerId);
  if (!objectId) {
    return false;
  }

  const result = await collectionCustomers.updateOne(
    {
      _id: objectId,
    },
    {
      // add the contact (if does not exist) to the contacts array
      $addToSet: { contacts: contact },
    },
  );
  console.log("#result", result);
  return result.modifiedCount > 0;
} //end addContact

async function updateContacts(customerId, contacts) {
  await initDBIfNecessary();

  const objectId = toObjectId(customerId);
  if (!objectId) {
    return false;
  }

  const result = await collectionCustomers.updateOne(
    {
      _id: objectId,
    },
    {
      $set: { contacts },
    },
  );
  return result.matchedCount > 0;
} //end updateContacts

async function updateFields(customerId, fields) {
  await initDBIfNecessary();

  const objectId = toObjectId(customerId);
  if (!objectId) {
    return false;
  }

  const result = await collectionCustomers.updateOne(
    {
      _id: objectId,
    },
    {
      $set: { fields },
    },
  );

  return result.matchedCount > 0;
}

//export the functions so they can be used in other files
module.exports = {
  insertCustomer,
  addContact,
  disconnect,
  getAllCustomers,
  deleteCustomer,
  getCustomerById,
  updateCustomer,
  updateContacts,
  updateFields,
};
