// controllers/temple.js
const db = require('../models');
const Temple = db.temples;

const apiKey =
  'Ezl0961tEpx2UxTZ5v2uKFK91qdNAr5npRlMT1zLcE3Mg68Xwaj3N8Dyp1R8IvFenrVwHRllOUxF0Og00l0m9NcaYMtH6Bpgdv7N';

const requireKey = (req, res) => {
  const key = req.header('apiKey');
  if (key !== apiKey) {
    res.status(401).json({ message: 'Invalid apiKey, please read the documentation.' });
    return false;
  }
  return true;
};

exports.create = (req, res) => {
  // Validate request
  if (!req.body?.name) {
    return res.status(400).json({ message: 'Content can not be empty! (name is required)' });
  }

  const temple = new Temple({
    temple_id: req.body.temple_id,
    name: req.body.name,
    description: req.body.description,
    location: req.body.location,
    dedicated: req.body.dedicated,
    additionalInfo: req.body.additionalInfo
  });

  temple
    .save()
    .then((data) => res.status(201).json(data))
    .catch((err) =>
      res.status(500).json({ message: err.message || 'Some error occurred while creating the Temple.' })
    );
};

exports.findAll = (req, res) => {
  if (!requireKey(req, res)) return;

  Temple.find(
    {},
    {
      temple_id: 1,
      name: 1,
      location: 1,
      dedicated: 1,
      additionalInfo: 1,
      _id: 0
    }
  )
    .then((data) => res.json(data))
    .catch((err) =>
      res.status(500).json({
        message: err.message || 'Some error occurred while retrieving temples.'
      })
    );
};

exports.findOne = (req, res) => {
  if (!requireKey(req, res)) return;

  const idNum = Number(req.params.temple_id);
  if (Number.isNaN(idNum)) {
    return res.status(400).json({ message: 'temple_id must be a number' });
  }

  Temple.findOne({ temple_id: idNum })
    .then((doc) => {
      if (!doc) return res.status(404).json({ message: 'Not found Temple with temple_id ' + idNum });
      res.json(doc);
    })
    .catch((err) => res.status(500).json({ message: 'Error retrieving Temple with temple_id=' + idNum }));
};

exports.searchTemples = async (req, res) => {
  if (!requireKey(req, res)) return;

  const q = (req.query.q || '').trim();
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const pageSize = Math.min(Math.max(parseInt(req.query.pageSize || '25', 10), 1), 100);

  const filter = {};
  if (q) {
    const rx = new RegExp(q, 'i');
    filter.$or = [{ name: rx }, { location: rx }, { description: rx }];
  }

  try {
    const [total, results] = await Promise.all([
      Temple.countDocuments(filter),
      Temple.find(
        filter,
        { _id: 0, temple_id: 1, name: 1, location: 1, dedicated: 1, additionalInfo: 1 }
      )
        .sort({ name: 1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean()
    ]);

    res.json({ page, pageSize, total, results });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Search failed' });
  }
};

exports.statsTemples = async (req, res) => {
  if (!requireKey(req, res)) return;
  try {
    const total = await Temple.estimatedDocumentCount();

    const withDedication = await Temple.countDocuments({ dedicated: { $exists: true, $ne: null, $ne: '' } });
    const withoutDedication = total - withDedication;

    // Top locations by frequency
    const topLocations = await Temple.aggregate([
      { $group: { _id: '$location', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      total,
      withDedication,
      withoutDedication,
      topLocations: topLocations.map(x => ({ location: x._id, count: x.count }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Stats failed' });
  }
};

exports.randomTemple = async (req, res) => {
  if (!requireKey(req, res)) return;
  try {
    const [doc] = await Temple.aggregate([{ $sample: { size: 1 } }]);
    if (!doc) return res.status(404).json({ message: 'No temples found' });
    delete doc._id;
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Random failed' });
  }
};

exports.bulkInsertTemples = async (req, res) => {
  if (!requireKey(req, res)) return;

  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  if (!items.length) {
    return res.status(400).json({ message: 'Provide items: [...]' });
  }

  try {
    const result = await Temple.insertMany(items, { ordered: false });
    res.json({ inserted: result.length, failed: items.length - result.length, errors: [] });
  } catch (err) {
    // insertMany with ordered:false returns Partial error info in err.writeErrors
    const errors = (err.writeErrors || []).map(e => e.errmsg || e.message);
    const inserted = (err.result?.result?.nInserted) ?? 0;
    res.status(207).json({ inserted, failed: items.length - inserted, errors });
  }
};

exports.updateDedication = async (req, res) => {
  if (!requireKey(req, res)) return;

  const idNum = Number(req.params.temple_id);
  if (Number.isNaN(idNum)) {
    return res.status(400).json({ message: 'temple_id must be a number' });
  }
  const { dedicated } = req.body || {};
  if (typeof dedicated !== 'string') {
    return res.status(400).json({ message: 'Provide dedicated as a string date' });
  }

  try {
    const r = await Temple.findOneAndUpdate(
      { temple_id: idNum },
      { $set: { dedicated } },
      { new: true, projection: { _id: 0 } }
    );
    if (!r) return res.status(404).json({ message: 'Temple not found' });
    res.json(r);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Update failed' });
  }
};

exports.listCountries = async (req, res) => {
  if (!requireKey(req, res)) return;
  try {
    const docs = await Temple.find({}, { location: 1, _id: 0 }).lean();
    const set = new Set();
    for (const d of docs) {
      if (!d.location || typeof d.location !== 'string') continue;
      const parts = d.location.split(',').map(s => s.trim()).filter(Boolean);
      if (parts.length) set.add(parts[parts.length - 1]); // last chunk = country
    }
    res.json(Array.from(set).sort());
  } catch (err) {
    res.status(500).json({ message: err.message || 'Could not compute countries' });
  }
};
