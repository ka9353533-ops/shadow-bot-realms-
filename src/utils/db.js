/**
 * Simple JSON file-based database — no MongoDB required.
 * Data is stored in ./data/*.json files.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function getFilePath(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readCollection(collection) {
  const file = getFilePath(collection);
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
}

function writeCollection(collection, data) {
  fs.writeFileSync(getFilePath(collection), JSON.stringify(data, null, 2));
}

// Generic CRUD
const db = {
  // Find one document matching query fields
  findOne(collection, query) {
    const data = readCollection(collection);
    return Object.values(data).find(doc =>
      Object.entries(query).every(([k, v]) => doc[k] === v)
    ) || null;
  },

  // Find all documents matching query fields
  find(collection, query = {}) {
    const data = readCollection(collection);
    return Object.values(data).filter(doc =>
      Object.entries(query).every(([k, v]) => doc[k] === v)
    );
  },

  // Insert or update a document (upsert by _id)
  save(collection, doc) {
    const data = readCollection(collection);
    if (!doc._id) doc._id = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    doc.updatedAt = new Date().toISOString();
    data[doc._id] = doc;
    writeCollection(collection, data);
    return doc;
  },

  // Delete one document matching query
  deleteOne(collection, query) {
    const data = readCollection(collection);
    const key = Object.keys(data).find(k =>
      Object.entries(query).every(([f, v]) => data[k][f] === v)
    );
    if (key) { delete data[key]; writeCollection(collection, data); }
  },

  // Count documents matching query
  count(collection, query = {}) {
    return db.find(collection, query).length;
  },

  // Sort and limit
  findSorted(collection, query = {}, sortField, direction = -1, limit = 10) {
    return db.find(collection, query)
      .sort((a, b) => direction * ((b[sortField] || 0) - (a[sortField] || 0)))
      .slice(0, limit);
  },
};

module.exports = db;
