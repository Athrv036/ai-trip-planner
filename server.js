// Update server.js to include API routes
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import API routes
const apiRoutes = require('./routes/api');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// API routes
app.use('/api', apiRoutes);

// Page routes
app.get('/', (req, res) => {
  res.render('index', { title: 'Home', active: 'home' });
});

app.get('/plan', (req, res) => {
  res.render('plan', { title: 'Plan Your Trip', active: 'plan' });
});

app.get('/itinerary', (req, res) => {
  res.render('itinerary', { title: 'My Itineraries', active: 'itinerary' });
});

app.get('/itinerary/view/:id', (req, res) => {
  res.render('itinerary-view', { title: 'View Itinerary', active: 'itinerary', id: req.params.id });
});

app.get('/account', (req, res) => {
  res.render('account', { title: 'My Account', active: 'account' });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
