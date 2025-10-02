require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const urlparser = require('url');
const app = express();

const port = process.env.PORT || 3000;

app.use(cors());

app.use(express.urlencoded({ extended: false }));

app.use('/public', express.static(`${process.cwd()}/public`));

let urlDatabase = [];
let shortIdCounter = 1;

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

app.post('/api/shorturl', function(req, res) {
  const originalUrl = req.body.url;
  
  let urlObject;
  try {
    urlObject = new urlparser.URL(originalUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(urlObject.hostname, (err) => {
    
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    const existingEntry = urlDatabase.find(entry => entry.original_url === originalUrl);
    
    if (existingEntry) {
      return res.json(existingEntry);
    }

    const newEntry = {
      original_url: originalUrl,
      short_url: shortIdCounter
    };
    
    urlDatabase.push(newEntry);
    shortIdCounter++;

    res.json(newEntry);
  });
});


app.get('/api/shorturl/:short_url', function(req, res) {
  const shortUrl = parseInt(req.params.short_url);

  if (isNaN(shortUrl)) {
    return res.json({ error: 'invalid short url format' });
  }

  const urlEntry = urlDatabase.find(entry => entry.short_url === shortUrl);

  if (urlEntry) {
    res.redirect(urlEntry.original_url);
  } else {
    res.json({ error: 'No short URL found for the given input' });
  }
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});