const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const bookingsFile = path.join(__dirname, 'bookings.json');
const reviewsFile = path.join(__dirname, 'reviews.json');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'celestialcleaners@gmail.com';
const EMAIL_HOST = process.env.EMAIL_HOST;
const EMAIL_PORT = process.env.EMAIL_PORT;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const EMAIL_SECURE = process.env.EMAIL_SECURE === 'true';

let transporter = null;
if (EMAIL_HOST && EMAIL_PORT && EMAIL_USER && EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT),
    secure: EMAIL_SECURE,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS
    }
  });
} else {
  console.warn('Email notifications are disabled. Set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, and EMAIL_PASS to enable them.');
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/bookings', (req, res) => {
  const { name, email, phone, service, date, time, notes } = req.body;
  if (!name || !email || !phone || !service || !date || !time) {
    return res.status(400).json({ error: 'Missing required booking fields.' });
  }

  const booking = {
    id: Date.now(),
    name,
    email,
    phone,
    service,
    date,
    time,
    notes: notes || '',
    requestedAt: new Date().toISOString()
  };

  fs.readFile(bookingsFile, 'utf-8', (readErr, content) => {
    if (readErr) {
      return res.status(500).json({ error: 'Unable to read bookings file.' });
    }

    let bookings = [];
    try {
      bookings = JSON.parse(content);
    } catch (parseErr) {
      return res.status(500).json({ error: 'Bookings storage is corrupted.' });
    }

    bookings.push(booking);

    fs.writeFile(bookingsFile, JSON.stringify(bookings, null, 2), async (writeErr) => {
      if (writeErr) {
        return res.status(500).json({ error: 'Unable to save booking.' });
      }

      if (transporter) {
        try {
          await transporter.sendMail({
            from: EMAIL_USER || ADMIN_EMAIL,
            to: ADMIN_EMAIL,
            replyTo: email,
            subject: `New booking request from ${name}`,
            text: `New booking request:\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nService: ${service}\nDate: ${date}\nTime: ${time}\nNotes: ${notes || 'None'}`,
            html: `<h2>New booking request</h2><p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Phone:</strong> ${phone}</p><p><strong>Service:</strong> ${service}</p><p><strong>Date:</strong> ${date}</p><p><strong>Time:</strong> ${time}</p><p><strong>Notes:</strong> ${notes || 'None'}</p>`
          });
        } catch (emailErr) {
          console.error('Failed to send booking notification email:', emailErr);
        }
      }

      res.json({ message: 'Booking request received.', booking });
    });
  });
});

app.get('/api/bookings', (req, res) => {
  fs.readFile(bookingsFile, 'utf-8', (err, content) => {
    if (err) {
      return res.status(500).json({ error: 'Unable to read bookings file.' });
    }

    try {
      const bookings = JSON.parse(content);
      res.json(bookings);
    } catch (parseErr) {
      res.status(500).json({ error: 'Bookings storage is corrupted.' });
    }
  });
});

app.post('/api/reviews', (req, res) => {
  const { name, comment, rating } = req.body;
  if (!name || !comment || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Missing or invalid review fields.' });
  }

  const review = {
    id: Date.now(),
    name,
    comment,
    rating,
    createdAt: new Date().toISOString()
  };

  fs.readFile(reviewsFile, 'utf-8', (readErr, content) => {
    if (readErr) {
      return res.status(500).json({ error: 'Unable to read reviews file.' });
    }

    let reviews = [];
    try {
      reviews = JSON.parse(content);
    } catch (parseErr) {
      return res.status(500).json({ error: 'Reviews storage is corrupted.' });
    }

    reviews.push(review);

    fs.writeFile(reviewsFile, JSON.stringify(reviews, null, 2), (writeErr) => {
      if (writeErr) {
        return res.status(500).json({ error: 'Unable to save review.' });
      }

      res.json({ message: 'Review saved.', review });
    });
  });
});

app.get('/api/reviews', (req, res) => {
  fs.readFile(reviewsFile, 'utf-8', (err, content) => {
    if (err) {
      return res.status(500).json({ error: 'Unable to read reviews file.' });
    }

    try {
      const reviews = JSON.parse(content);
      res.json(reviews);
    } catch (parseErr) {
      res.status(500).json({ error: 'Reviews storage is corrupted.' });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Celestial Services server running at http://localhost:${PORT}`);
});
