const bookingForm = document.getElementById('bookingForm');
const bookingMessage = document.getElementById('bookingMessage');
const reviewForm = document.getElementById('reviewForm');
const reviewMessage = document.getElementById('reviewMessage');
const reviewList = document.getElementById('reviewList');

async function loadReviews() {
  try {
    const response = await fetch('/api/reviews');
    const payloadText = await response.text();
    let reviews;
    try {
      reviews = JSON.parse(payloadText);
    } catch (parseErr) {
      console.error('Failed to parse reviews JSON:', parseErr, payloadText);
      reviewList.innerHTML = '<p class="muted">Unable to load reviews at the moment.</p>';
      return;
    }

    // Store reviews for carousel rendering
    if (!Array.isArray(reviews) || reviews.length === 0) {
      reviewsCache = [];
      renderCarousel();
      return;
    }

    reviewsCache = reviews.slice().reverse(); // newest first
    startCarousel();
  } catch (error) {
    reviewList.innerHTML = '<p class="muted">Unable to load reviews at the moment.</p>';
  }
}

// Carousel state and helpers
let reviewsCache = [];
let carouselIndex = 0;
let carouselTimer = null;
const VISIBLE_COUNT = 3;
const ROTATION_MS = 5000;

function renderCarousel() {
  const reviews = reviewsCache || [];
  if (!reviews.length) {
    reviewList.innerHTML = '<p class="muted">No reviews yet. Be the first to leave a comment.</p>';
    return;
  }

  // If there are fewer than or equal to VISIBLE_COUNT, show all
  if (reviews.length <= VISIBLE_COUNT) {
    reviewList.innerHTML = reviews
      .map((review) => {
        const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        return `
          <article class="review-card">
            <div class="review-card-header">
              <strong>${review.name}</strong>
              <span class="review-stars">${stars}</span>
            </div>
            <p>${review.comment}</p>
            <small>${new Date(review.createdAt).toLocaleString()}</small>
          </article>
        `;
      })
      .join('');
    return;
  }

  // Render a slice of VISIBLE_COUNT starting at carouselIndex (wrap-around)
  const slice = [];
  for (let i = 0; i < VISIBLE_COUNT; i++) {
    const idx = (carouselIndex + i) % reviews.length;
    slice.push(reviews[idx]);
  }

  reviewList.innerHTML = slice
    .map((review) => {
      const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
      return `
        <article class="review-card">
          <div class="review-card-header">
            <strong>${review.name}</strong>
            <span class="review-stars">${stars}</span>
          </div>
          <p>${review.comment}</p>
          <small>${new Date(review.createdAt).toLocaleString()}</small>
        </article>
      `;
    })
    .join('');
}

function startCarousel() {
  stopCarousel();
  carouselIndex = 0;
  renderCarousel();
  if ((reviewsCache || []).length > VISIBLE_COUNT) {
    carouselTimer = setInterval(() => {
      carouselIndex = (carouselIndex + VISIBLE_COUNT) % reviewsCache.length;
      renderCarousel();
    }, ROTATION_MS);
  }
}

function stopCarousel() {
  if (carouselTimer) {
    clearInterval(carouselTimer);
    carouselTimer = null;
  }
}

bookingForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const service = document.getElementById('service').value;
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;
  const notes = document.getElementById('notes').value.trim();

  if (!name || !email || !phone || !service || !date || !time) {
    bookingMessage.textContent = 'Please fill in all required fields before submitting.';
    bookingMessage.style.color = '#f87171';
    return;
  }

  bookingMessage.textContent = 'Sending your booking request...';
  bookingMessage.style.color = '#d9b44a';

  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, email, phone, service, date, time, notes })
    });

    const payloadText = await response.text();
    let result;
    try {
      result = JSON.parse(payloadText);
    } catch (parseError) {
      throw new Error(`Server response was not JSON: ${payloadText}`);
    }

    if (!response.ok) {
      throw new Error(result.error || 'Unable to send booking request.');
    }

    bookingMessage.textContent = `Thanks, ${name}! Your request for ${service} on ${date} at ${time} has been received.`;
    bookingMessage.style.color = '#d9b44a';
    bookingForm.reset();
  } catch (error) {
    bookingMessage.textContent = error.message;
    bookingMessage.style.color = '#f87171';
  }
});

reviewForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  const name = document.getElementById('reviewName').value.trim();
  const comment = document.getElementById('reviewComment').value.trim();
  const rating = Number(document.getElementById('reviewRating').value);

  if (!name || !comment || !rating) {
    reviewMessage.textContent = 'Please fill in all review fields.';
    reviewMessage.style.color = '#f87171';
    return;
  }

  reviewMessage.textContent = 'Submitting your review...';
  reviewMessage.style.color = '#d9b44a';

  try {
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, comment, rating })
    });

    const payloadText = await response.text();
    let result;
    try {
      result = JSON.parse(payloadText);
    } catch (parseError) {
      throw new Error(`Server response was not JSON: ${payloadText}`);
    }

    if (!response.ok) {
      throw new Error(result.error || 'Unable to submit review.');
    }

    reviewMessage.textContent = 'Thanks! Your comment has been posted.';
    reviewMessage.style.color = '#d9b44a';
    reviewForm.reset();
    loadReviews();
  } catch (error) {
    reviewMessage.textContent = error.message;
    reviewMessage.style.color = '#f87171';
  }
});

const businessNames = [
  { text: 'Celestial Services', color: '#d9b44a' },
  { text: 'Celestial Cleaners', color: '#7dd3fc' },
  { text: 'Celestial Care', color: '#fda4af' }
];
let businessNameIndex = 0;

function rotateBusinessName() {
  const businessName = document.getElementById('businessName');
  if (!businessName) return;
  businessNameIndex = (businessNameIndex + 1) % businessNames.length;
  const next = businessNames[businessNameIndex];
  businessName.textContent = next.text;
  businessName.style.color = next.color;
}

setInterval(rotateBusinessName, 5000);

loadReviews();
