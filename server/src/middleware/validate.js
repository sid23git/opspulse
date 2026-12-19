const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    res.status(400).json({ error: error.errors ? error.errors[0].message : 'Validation failed' });
  }
};

module.exports = validate;