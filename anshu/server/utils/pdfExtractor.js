const pdf = require('pdf-parse');

const extractPdfText = async (buffer) => {
  const parsed = await pdf(buffer);
  return parsed.text?.trim() || '';
};

module.exports = { extractPdfText };
