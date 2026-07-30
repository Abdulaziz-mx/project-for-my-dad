import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Parser from 'rss-parser';

dotenv.config({ path: new URL('../.env', import.meta.url) });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const frontendPath = path.join(__dirname, '../../../frontend');

app.use(cors());
app.use(express.json());
app.use(express.static(frontendPath));

const dataPath = path.join(__dirname, '../data/gallery-items.json');
const readItems = () => JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const writeItems = (items) => fs.writeFileSync(dataPath, JSON.stringify(items, null, 2));
const cacheDir = path.join(__dirname, '../data');
const newsCacheFile = path.join(cacheDir, 'news-cache.json');
const moviesCacheFile = path.join(cacheDir, 'movies-cache.json');

const newsData = [
  {
    id: 1,
    category: 'Siyosat',
    title: 'Oilaviy qadriyatlar haqida yangi qonun loyihasi',
    summary: 'Mamlakatda oilaviy meros va tarixni saqlashga oid muhim qadamlar ko‘rilmoqda.',
    date: '2026-07-27',
    source: 'Kun.uz',
    url: 'https://kun.uz'
  },
  {
    id: 2,
    category: 'Jamiyat',
    title: 'Yangi oilaviy tadbirlar va madaniy festivallar',
    summary: 'Respublika bo‘ylab oila uchun qulay va ma’naviy tadbirlar tashkil etilmoqda.',
    date: '2026-07-26',
    source: 'Kun.uz',
    url: 'https://kun.uz'
  }
];

const moviesData = [
  {
    id: 1,
    title: 'Oilaviy xotiralar',
    genre: ['Drama', 'Oila'],
    description: 'Mehnat va muhabbatga bag‘ishlangan sezgir oilaviy hikoya.',
    year: 2026,
    duration: '1 soat 52 daq.',
    rating: '8.4/10',
    poster: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5OjcBCgoKDQwNGg8PGjclHyU3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3N//AABEIAJQAnAMBIgACEQEDEQH/xAAcAAAABwEBAAAAAAAAAAAAAAABAgMEBQYHAAj/xAA7EAABAwIDBQUHAwMDBQAAAAABAAIDBBEFEiEGEzFBUQciYXGRFCMygaGxwULR4SRS8RUzciU2YpKi/8QAGQEAAwEBAQAAAAAAAAAAAAAAAQIDBAAF/8QAIBEAAgIDAQEBAQEBAAAAAAAAAAECEQMSITFBMiITBP/aAAwDAQACEQMRAD8A13VddGLSgylYDXYW5RblGLfFBlQsIFyEbO5BZBZGzuA5zzXZigsuXWGkDmNl1yVXNsdrKTZalifPE6eeYkRQt524knkFT6HteiNQBiGDmKAm28gmzuaOpBAuj1nUalcrkhR1UNbSxVNM8SQytDmOHMFLXQsNArlyKULDQN0KIhug2cCguikoLobBSDEoLoLouZDYNEmUQ2SuVJuatUotGRMIUUozgiGyiyiBRbhASilym5DJB7ohJPDkilyKXWFyhs34GqMb7aJ8+0lLDr7qkv4d5x/ZZ/cgX6cFsG3mG020NfC6F7BumlrpCD3tdPyqe3YqV1dTwQgS+0SiO7TcMvxJHgAT6LRHZR6huP6ap2f08lPsjhscjiTus2vIE3AVhTeCNsEEcMejI2hoHgNEpmss7l0NCl12ZIl6AvQ2Coi2YIC8c0hmVa29xuXB8Dc+nfknmdkY7oOZQ2t0HUksS2pwLDJzBXYpTQzDixzrkeYHBOMNxnDsWhMuGVsFUwcTE+5HmOIXmapqDLI57nEvJu5xOpN1IbMY1PgmMQV1O8tDHgytbwey+oIWh4HrYimro9LZkF03pqmOogjmheHxyNDmuB4g8ErmWVsskTySkNlzpgkJJgt2bNGuGGMGc96RfJ4oj5QknPWGWSzRGAoZD1Rd4UkXIkkoiifI7gxpd6JE22V1pEfi2PMoZHQxtbJK0Xdc6NVcq8aqKu2+mdl5NaAB/PzUTNUGZ0kjiSXSakpNzl6eOEYpMyytskRUtOmY26EJeGr3bxIyTK8cCNCFExvAb80YSBV2sXQt9FtC6+WqG8HN7dD6KZgqIqmESwvDmnmOR6LORJY3HFT2yNbepnp3OJz94eYWXLCNWi2Nv6WslFJRSUW6yNGmhS/RZH2w10v+oU9JrumxG3S5K1nMGgucQANSTyWVdpz2VtdBLDE18MbSC6+rzfgnxr+rOflGWvKBjyHAjkgnI3jsoIbxAPIIlzyK9JLh5rdM3HsnxTe4DFQTPJfG526J5tvw8LK96n4dV592AxtmGYywS5i2TutGawDj+Vu9PVxVMEczCS17QQQCftdedmg4yN+OalElTMepRDIfFRDp4BqKhh8noGSsl0D/AJ5r3WdQb+jUkSpcgJUeY7N/3P8A6XMZmOUVAB6ZkyxMGyHyZY/MYMInINi4ZR80f2aT9LzfkS82ULtYJIsOayVwOZ+neJ5K2PE7FlNNFPp33dM29wQCPNLWsweSZ0RvVSeLU+I7oW1eGfxiQOqEuIuSbBAdEnKToORXBEpalzOBuHEWUvs9UbnEoJD1F/moCugk7pYXFjDmIHBvJPMOeRILOsQND0KnLwdGqu4pMhQJpK1wZL/qLhmAPFAaau54pNl8brM0VUh1tRVey4XlaSDKbHrlHH8LM8blIpo33Nsx0PQqz46Z2vZBVzSysue8/mP2uqntDn3XdbbTOLcgP8qsVwCdsouIx7qpk0sCf5TS91MV0YfGXHjZQoJtoteN3ExZ46yHVDc1DAG5rkC32WmUAqYKcMgnmhbzax5AvzNlnmAwNmxCK/6Tm9FpcchawC49VLL6Vw2kXcUmG5cwY8eAKPEykBBbFfW9r6+qEYZVNNyGeWa6rfaBUVmD4NHJBdhnk3bntHwiyzpR+F7bZaGYhRiTd54w7kwyAlIVk8sJ3keUt45S3isBdVP3ud8pzk/EOI+a2DstxoYxh09LXEvkpiMkhF7sOlj5WTuOqEJmlxyJ+stM2/MC4UNtlXMkEDYRkba5711exFBGy4ha63Rv8KhbcOE2IhsbN2I4hpZGAGQmGRkuMvEDS/S/+E+cLADwRcLYWUkzCdM7HEW1vrb7lC93esVVCy9EZTZBE4Wta5P0Sku6t3yfkE0L2hwEedxv0RORL0NPHURV0IF3OpnZPMaqAw+YGWx6EKz7Ms/6neQfBC97gOluCq74DFWOcCSA42AU2Uj4aphkcUtBTOkJF4hfveH0Tl2H0zmavd/7pvgpjOGUpcCCYxdPTumA8Q0C5LRySCUZZ2qVRpcSoqWkndeGLO4h2t3HQfT6plW4dM7BMMxKrvvakOa4cGtB+E+igsYnm2g2jmkjzPdPPu2A9L2C0XaGSN24w1jRuaNjQ7oXABEs3qjKK2J+V0JFiBYqLjw54cLnQGxK0TEMGpZ3PeWuY/qw9OqbQ4LRloLw95sOJ0TKTj4JLSfWVVlLNRRQVUPu94XND+enJX/YrZ047hMldWTFznTua0noAPzdV/aqAxUlPu22gidq1o4Xt+y0TsqGfZCE5QffyjX/AJFc3Zyqi9bxtu4foVUe0fCpcc2YnpqNzd+yRszWkWzBvEehKtdTVwwxvklEjWs1JIAVUxbaE1ke5pA+KO+r83ed6cAowi27Qm1emAtw+oLwA0kONgbrfOzbZ9+z+BtFTH/Vz9+Uj9IPAKrmgpc5c2njzdd2P2VlodqpaOnZFPEJ8gtnzEOA/KvNSZy1XhchK4fpI8VRu16d8Wzkc8WaORk7QH+BVrw3GIMShzwAZh8UZPeCp3a/vKnZmIMO7AqW5s3NSS6MgmD0xj2Bw6SUZpp5hK95tc3LiB6KGmcRIeST2Y2tp6nZtuD4lNlqaRuanlA/3Q2/d89fmiSkudnabtPBWi/gskOYZAe66xCU3jGA7oNa48+YUdc342Sl78NU4tEzs0+ODGI3Odmz3brqNQqBtdjVfR7Q4lTU0wbC2ZzWAMGgvyVimxD2BzJIspnY4ODb9DzVBx6Z9ViM9RILPkJdw5k6pFWwXahYtR7UYzSyMfFiVQ0tFh37j0W0Ue0f+q7Gz4k4hkgpnCQX/VbVefgrvgddPHsVicMbzkkLWOaTo0E8Qjkil0XC3L0kezikD6+bE5m+6oos4vzk/SPv9FOyEyyPe/4nkk+ZXYNTNw7Zmkp43xk1f9RIWHU8gD9PRA8hqRIfJK3QnKbteTzF/om0bSI7c8v1AulpT3HHoP3RGGxb8j9lzAFradtXRSRWvvGaeGlx9VO9nHtUOysDRdt5ZT598qKhHu7cbcPkp/CDWxYfFHRvp2wtvYOZqLkn8rg3wcYtirqmhliEeR2hzXvcXVRmqZDJlDsuUG9uasWM1MW4ZFHGGHUuI1uqjLIRUSZdeCMP5Rz6x6x0haTndr4pvJM4OyscfEkpAvnl7rHWHNOIKcRPYx7veSEAXPVM2zqQtTVjqR7ZGTGKVpvmBsnG1+MOx/AWUpDA+J2dzw6wfb7KXmwjDaimijmbncwWL2XDvsm0WysInY9jqmSAOuYzEdfC6Sw2Z3gOC1ldUOqYIHsp4GOeZnR3YbD4QeqSkmnp3+5lfHzyg6LavZZXMyNpZWNAs1pAa0LGMXiMNZMwixa4j0K5O2M/BF+O4mwBsczXXNu8wGyB2JYhMPe1LrHiGd0IuFYccTqpY2mxihdN55QjWAsANE7YiXRahkO+Y6V1mBwLnOPAApjtG8yYlNlc0xXLoy22ourdsVgUOO10tPVB24bCXEt4g8k5262TpcHpIaegbLM90DnOe/VziHf4U1KpWUkrhRmBbZt/C6k8JrjTw1FM+whnjyO8/wDKUGC1b8rWwvyk2JtwCuWxmwsOJzVUGIBzWNBLHMOt+AKpLIqJQg4ux1su+R+BU4ldmy5mNJP6Q4p1KTn8iE6p8Cfs9CcNkmExjLnB4FtCSQkZm2a4+RSrwEnbGrrujf1ufsElnAtYglrRex4FOnR6zi/QhR1O0h783G6DCSEL++R5EKSpauSniDGHQm6iohZwPgQnjAXNC44Li9RXz7TDBYqWASOha5z3OcQ2/XXT0TCahbHUyxucxuR+Qtab3IU02tji7T552xmSGVrIZH2HcJaLeSjsZyjG67KGuyzuGa2o1SQndWUkqQkGZW2hYI//ADdx9EfDmx0+J0z3XldvGlzifFINJvr80aON8s8bI/ic4Aeqq3wRdNbAACJ5EptSwSQNtJM+U2GrgBZLElZHLpTUM5xFze3LgsB2oJOOV12Fg3zrNPEaretT5DX5rGdqcOecXrHVEmaTekkp8b6c0D2dYcamfFJx8MVFICPPgq/kPdWg9l+E7umxSrzGz2bkAcOF9foqTMzJM5v9riE+3WBLpofZRTWhrag2/Sz8p1tPUxYlXR7hvu6cObn/AL7nX7Imx0raPYqolb3ZJJXMB6nQBNWCzR5LoQvoJypjZkDL8De9rqe2Vnjpa7K7hMMpJ5c1ER63J63R6aQxzGx7wP8AK6SOi2yT2hIkxWoI5ED0ChZW3YfJSlZJvpZJHalxvdR7+BVV4R+jfLecH+9llHFmSY3HFSjm91t+LHfRNa5mUh/IFBoZMANA+ScROIbySDNbX4EI7CbIBLFVYZh9Riba41kntLbaU93GQDgCAFVNtGTUeMGphZJC2ducCVtsx4HRbhHDFGLRxsYOjWgLOu1qnBFNLlNt25oNr94G/wCVN4/86Y0cu8qM0p8ZrZS4eyRENNr5rKX2Vmq6/aShilytYH53NaOguonDY/6OQuNu+b3Vo7OKYSY5JOwdyCJ2o6nT90JzerKqNM0xDYdEW6FYlJlKAyguGnDVZltvSugxycn4ZbPatOVK7SaV4gpq6NtxHeNx6X4XVcUv6ElHgw7OKl8NVX0hPdkgMjfNv8KiVE16iUnjnP3U9gFcMNxJ1TJJoIJAR5t0VMbUEgPcTqSTdalHrJ3RpeC1ObZqip+AEkkh9dE8BUVhLDDhlGwk96Br/UlSeawPknXETl1iEMmYH/kQudJacm/IFNqd2V7h1JSrfe1BDen0SPo8eEoTdgI4WCbP+Jw8EsSGtyg8AE0lqG9420Gl2qq4iVWw41JB5pGqbvKdw/tSXtjb6EfMoPaTIXsaQNAUGw6tCUL+60cwjl1iQOqbMkY2RzSbG6GSWx0B1F+KUajduare3OH09TgVS+VpLoW7yM34FcuT/wDR+SOL9IxKoldSxSbq1t6BYi/EK8dlbRJSYjUuHvN62PThYC/5K5csWT8HoyLyuCFcsiOAVf29/wC1a1x1yZXAcjquXKkP0gMygwxnCoZHMDpZKYzOkPxFxH2VZY4uYSVy5eovGZ5eml0xJioW8m0sQHopB5JY43I8kC5Rs6iPafdOfzAXYRM6WeIut3/isgXLn8G+EyACTcfqsmD2jdPYblvRcuVBEMaCJslM9z7ksuAb9F0bQHZhxfGL+qFcgMyOqJHb0G/G6ce0yZGcPhHJcuQOP//Z',
    link: 'https://www.netflix.com'
  },
  {
    id: 2,
    title: 'Shahar va xotiralar',
    genre: ['Drama', 'Tarjima'],
    description: 'Sevgi va qalbdagi joylar haqidagi zamonaviy film.',
    year: 2026,
    duration: '2 soat 5 daq.',
    rating: '8.1/10',
    poster: 'https://images.unsplash.com/photo-1516910817561-7e40215a78d1?auto=format&fit=crop&w=800&q=80',
    link: 'https://www.netflix.com'
  }
];

// RSS parser for Kun.uz
const rssParser = new Parser();

async function fetchNews() {
  try {
    // Try common Kun.uz RSS endpoint
    const feed = await rssParser.parseURL('https://kun.uz/rss');
    const items = (feed.items || []).slice(0, 12).map((item, idx) => ({
      id: item.link || item.guid || `kun-${Date.now()}-${idx}`,
      category: (item.categories && item.categories[0]) || 'Yangilik',
      title: item.title || '',
      summary: item.contentSnippet || item.content || '',
      date: item.pubDate || '',
      source: 'Kun.uz',
      url: item.link || ''
    }));
    return { source: 'live', items };
  } catch (err) {
    console.error('Failed to fetch Kun.uz RSS:', err && err.message ? err.message : err);
    return { source: 'fallback', items: newsData };
  }
}

async function fetchMovies() {
  const tmdbKey = process.env.TMDB_API_KEY;
  if (!tmdbKey) {
    return moviesData;
  }

  try {
    const tmdbRes = await fetch(`https://api.themoviedb.org/3/trending/movie/week?api_key=${tmdbKey}`);
    if (!tmdbRes.ok) throw new Error(`TMDB status ${tmdbRes.status}`);
    const data = await tmdbRes.json();
    const imageBase = 'https://image.tmdb.org/t/p/w500';
    const items = (data.results || []).slice(0, 12).map((m) => ({
      id: m.id,
      title: m.title || m.name || 'Untitled',
      genre: (m.genre_ids || []).map(String),
      description: m.overview || '',
      year: m.release_date ? m.release_date.split('-')[0] : '',
      duration: m.runtime ? `${m.runtime} min` : '',
      rating: m.vote_average ? `${m.vote_average}/10` : '',
      poster: m.poster_path ? imageBase + m.poster_path : '',
      link: `https://www.themoviedb.org/movie/${m.id}`
    }));
    return { source: 'live', items };
  } catch (err) {
    console.error('Failed to fetch TMDB:', err && err.message ? err.message : err);
    return { source: 'fallback', items: moviesData };
  }
}

// Simple in-memory cache with periodic refresh to avoid fetching on every request
let cachedNews = newsData;
let cachedMovies = moviesData;
let cachedNewsSource = 'fallback';
let cachedMoviesSource = 'fallback';
const CACHE_TTL_MS = Number(process.env.CACHE_TTL_MS) || 1000 * 60 * 10; // 10 minutes

async function refreshCaches() {
  try {
    const [nRes, mRes] = await Promise.all([fetchNews(), fetchMovies()]);
    if (nRes && Array.isArray(nRes.items) && nRes.items.length) {
      cachedNews = nRes.items;
      cachedNewsSource = nRes.source || 'live';
      try { fs.writeFileSync(newsCacheFile, JSON.stringify({ source: cachedNewsSource, items: cachedNews }, null, 2)); } catch (e) {}
    }
    if (mRes && Array.isArray(mRes.items) && mRes.items.length) {
      cachedMovies = mRes.items;
      cachedMoviesSource = mRes.source || 'live';
      try { fs.writeFileSync(moviesCacheFile, JSON.stringify({ source: cachedMoviesSource, items: cachedMovies }, null, 2)); } catch (e) {}
    }
    console.log('Caches refreshed: news', cachedNews.length, 'movies', cachedMovies.length);
  } catch (err) {
    console.error('Error refreshing caches', err && err.message ? err.message : err);
  }
}

// initial load
// load persisted caches if present
try {
  if (fs.existsSync(newsCacheFile)) {
    const jd = JSON.parse(fs.readFileSync(newsCacheFile, 'utf8'));
    if (Array.isArray(jd.items) && jd.items.length) { cachedNews = jd.items; cachedNewsSource = jd.source || 'fallback'; }
  }
} catch (e) {}
try {
  if (fs.existsSync(moviesCacheFile)) {
    const jd = JSON.parse(fs.readFileSync(moviesCacheFile, 'utf8'));
    if (Array.isArray(jd.items) && jd.items.length) { cachedMovies = jd.items; cachedMoviesSource = jd.source || 'fallback'; }
  }
} catch (e) {}

refreshCaches();
setInterval(refreshCaches, CACHE_TTL_MS);

function authenticate(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) {
    return res.status(401).json({ message: 'Token yo‘q' });
  }

  try {
    jwt.verify(token, 'secret-key');
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token noto‘g‘ri' });
  }
}

const apiRouter = express.Router();

apiRouter.get('/items', (req, res) => {
  const items = readItems();
  res.json(items);
});

apiRouter.post('/items', authenticate, (req, res) => {
  const items = readItems();
  const newItem = {
    id: Date.now(),
    ...req.body,
    viewed: false,
    viewedBy: ''
  };
  items.push(newItem);
  writeItems(items);
  res.status(201).json(newItem);
});

apiRouter.post('/items/:id/view', (req, res) => {
  const items = readItems();
  const item = items.find((entry) => entry.id === Number(req.params.id));
  if (!item) {
    return res.status(404).json({ message: 'Element topilmadi' });
  }
  item.viewed = true;
  item.viewedBy = req.body.viewer || 'Foydalanuvchi';
  writeItems(items);
  res.json(item);
});

apiRouter.delete('/items/:id', authenticate, (req, res) => {
  const items = readItems();
  const filtered = items.filter((entry) => entry.id !== Number(req.params.id));
  if (filtered.length === items.length) {
    return res.status(404).json({ message: 'Element topilmadi' });
  }
  writeItems(filtered);
  res.json({ success: true });
});

apiRouter.get('/news', async (req, res) => {
  res.json({ source: cachedNewsSource, items: cachedNews });
});

apiRouter.get('/movies', async (req, res) => {
  res.json({ source: cachedMoviesSource, items: cachedMovies });
});

apiRouter.post('/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    const token = jwt.sign({ username }, 'secret-key', { expiresIn: '1h' });
    return res.json({ token });
  }
  return res.status(401).json({ message: 'Noto‘g‘ri login yoki parol' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', apiRouter);

app.use((req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

export function createApp() {
  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
  });
}
