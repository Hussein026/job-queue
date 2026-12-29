const types = ['uppercase', 'reverse', 'count', 'sum'];
function validate(body) {
  const { type, text } = body || {};
  return types.includes(type) && typeof text === 'string' && text.length > 0 && text.length <= 500;
}
module.exports = validate;
