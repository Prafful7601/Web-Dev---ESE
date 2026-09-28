// api.js - one small helper that every screen uses to talk to the backend

const API_URL = 'http://localhost:4000/api'; // where the backend (kitchen) lives

// Send a request to the backend and return the JSON answer
export async function request(path, method = 'GET', body) {
  const token = localStorage.getItem('token'); // our saved login token (if any)

  const response = await fetch(API_URL + path, {
    method: method,
    headers: {
      'Content-Type': 'application/json',                   // "I am sending JSON"
      ...(token ? { Authorization: 'Bearer ' + token } : {}), // attach token if logged in
    },
    body: body ? JSON.stringify(body) : undefined,          // turn JS object into JSON text
  });

  const data = await response.json(); // turn the JSON answer back into a JS object

  // If the status is not 2xx (e.g. 400, 401, 404), throw the server's error message
  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}
