// Pure, DOM-free functions — imported by app.js and unit tests

const VALID_CREDENTIALS = { username: 'admin', password: 'password123' };

export function validateCredentials(username, password) {
  return username === VALID_CREDENTIALS.username && password === VALID_CREDENTIALS.password;
}

export function mapNominatimResults(json) {
  return json.map(item => ({
    fullAddress: item.display_name,
    suburb     : item.address?.suburb || item.address?.neighbourhood || null,
    city       : item.address?.city   || item.address?.town          || item.address?.village || null,
    postcode   : item.address?.postcode || null,
  }));
}

export function buildSearchParams(query) {
  return new URLSearchParams({
    q            : query,
    countrycodes : 'nz',
    format       : 'json',
    addressdetails: '1',
    limit        : '10',
  });
}
