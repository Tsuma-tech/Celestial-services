# Celestial Services Website

A simple website for Celestial Services, providing cleaning and property maintenance service details with a booking form and a small backend API for storing requests.

## Files
- `index.html` — landing page with service sections and booking form
- `styles.css` — page styling
- `script.js` — client-side booking form behavior
- `server.js` — Node.js booking API and static file server
- `bookings.json` — saved booking requests
- `package.json` — project dependencies and run script
- `.gitignore` — ignore `node_modules`

## Usage
1. Install dependencies:

```bash
npm install
```

2. Start the site and API server:

```bash
npm start
```

3. Open the site in a browser:

```bash
http://localhost:3000
```

4. Submit a booking request through the form.

## Booking storage
- Booking requests are saved to `bookings.json`.
- You can view saved bookings by requesting `http://localhost:3000/api/bookings`.

## Email notifications
To receive booking emails, configure SMTP environment variables before starting the server:

```bash
export EMAIL_HOST=smtp.example.com
export EMAIL_PORT=587
export EMAIL_USER=your-smtp-login
export EMAIL_PASS=your-smtp-password
export EMAIL_SECURE=false
export ADMIN_EMAIL=celestialcleaners@gmail.com
```

Then start the server with `npm start`.

If email is not configured, bookings will still save locally but no notification email will be sent.
