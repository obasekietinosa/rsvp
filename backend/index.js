const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {
  getEventDetails,
  getInviteBySlug,
  searchInvite,
  addRsvp
} = require('./googleSheetsService');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/event-details', async (req, res) => {
  try {
    const details = await getEventDetails();
    res.json(details);
  } catch (error) {
    console.error('Error fetching event details:', error);
    res.status(500).json({ error: 'Failed to fetch event details' });
  }
});

app.get('/api/invite/:slug', async (req, res) => {
  try {
    const invite = await getInviteBySlug(req.params.slug);
    if (invite) {
      res.json(invite);
    } else {
      res.status(404).json({ error: 'Invite not found' });
    }
  } catch (error) {
    console.error('Error fetching invite:', error);
    res.status(500).json({ error: 'Failed to fetch invite' });
  }
});

app.post('/api/search-invite', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'Query is required' });

    const invite = await searchInvite(query);
    if (invite) {
      res.json(invite);
    } else {
      res.status(404).json({ error: 'Invite not found' });
    }
  } catch (error) {
    console.error('Error searching invite:', error);
    res.status(500).json({ error: 'Failed to search invite' });
  }
});

app.post('/api/rsvp', async (req, res) => {
  try {
    await addRsvp(req.body);
    res.json({ success: true, message: 'RSVP successful!' });
  } catch (error) {
    console.error('Error adding RSVP:', error);
    res.status(400).json({ error: error.message || 'Failed to submit RSVP' });
  }
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
