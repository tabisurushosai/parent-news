import { feeds } from '../lib/feeds.js';
import { parseRSS, parseMEXTSubsidies } from '../lib/parser.js';
import { storage } from '../lib/storage.js';
import { ai } from '../lib/ai.js';

const ALARM_NAME = 'FETCH_FEEDS_ALARM';

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(ALARM_NAME, {
    periodInMinutes: 60
  });
  console.log('Alarm created: FETCH_FEEDS_ALARM (every 60 mins)');
  fetchFeeds();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    fetchFeeds();
  }
});

async function fetchFeeds() {
  console.log('Fetching feeds started at', new Date().toISOString());
  let allNewArticles = [];
  for (const feed of feeds) {
    try {
      const response = await fetch(feed.url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const content = await response.text();
      console.log(`Fetched ${feed.name}: ${content.length} bytes`);
      
      let articles = [];
      if (feed.type === 'html') {
        articles = parseMEXTSubsidies(content);
      } else {
        articles = parseRSS(content);
      }
      
      articles.forEach(a => {
        a.source = feed.name;
        // Default category from feed, but AI will refine it
        a.category = feed.category || 'その他';
      });
      allNewArticles = allNewArticles.concat(articles);
    } catch (error) {
      console.error(`Failed to fetch ${feed.name}:`, error);
    }
  }
  
  if (allNewArticles.length > 0) {
    // Check which articles are actually new (not in storage)
    const currentArticles = await storage.getArticles();
    const existingLinks = new Set(currentArticles.map(a => a.link));
    const uniqueNewArticles = allNewArticles.filter(a => a.link && !existingLinks.has(a.link));

    if (uniqueNewArticles.length > 0) {
      console.log(`Processing ${uniqueNewArticles.length} new articles for summarization...`);
      const apiKey = await ai.getApiKey();
      
      // Process only a limited number of new articles at once to avoid hitting limits
      // or taking too long. Let's say top 10 from the batch.
      const toProcess = uniqueNewArticles.slice(0, 10);
      
      for (const article of toProcess) {
        if (apiKey) {
          try {
            const result = await ai.summarizeArticle(article);
            // Assign all returned fields (summary, category, deadline, target, amount)
            Object.assign(article, result);
            console.log(`Summarized: ${article.title}`);
          } catch (e) {
            console.error(`AI Summarization failed for ${article.title}:`, e);
          }
        }
      }
      
      await storage.addArticles(uniqueNewArticles);
      console.log(`Saved ${uniqueNewArticles.length} unique articles to storage.`);
    }
  }

  // Check for weekly digest (Monday only)
  await checkWeeklyDigest();
}

async function checkWeeklyDigest() {
  const now = new Date();
  if (now.getDay() !== 1) return; // Only on Monday

  const weekId = getMondayDate();
  const digests = await storage.getWeeklyDigests();
  if (digests.some(d => d.weekId === weekId)) {
    console.log(`Weekly digest for ${weekId} already exists.`);
    return;
  }

  console.log(`Generating weekly digest for ${weekId}...`);
  const articles = await storage.getArticles();
  
  // Filter articles from the last 7 days
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weeklyArticles = articles.filter(a => {
    const fetchedAt = a.fetchedAt ? new Date(a.fetchedAt) : new Date(0);
    return fetchedAt >= sevenDaysAgo;
  });

  // Select top articles: favorites first, then most recent
  let topArticles = weeklyArticles.filter(a => a.isFavorite);
  if (topArticles.length < 5) {
    const nonFavorites = weeklyArticles.filter(a => !a.isFavorite)
      .sort((a, b) => new Date(b.fetchedAt) - new Date(a.fetchedAt));
    topArticles = [...topArticles, ...nonFavorites.slice(0, 10 - topArticles.length)];
  } else {
    topArticles = topArticles.slice(0, 10);
  }

  if (topArticles.length > 0) {
    const apiKey = await ai.getApiKey();
    if (apiKey) {
      try {
        const digest = await ai.generateWeeklyDigest(topArticles, weekId);
        await storage.saveWeeklyDigest(digest);
        console.log(`Weekly digest for ${weekId} saved.`);
      } catch (e) {
        console.error('Failed to generate weekly digest:', e);
      }
    }
  }
}

function getMondayDate() {
  const d = new Date();
  const day = d.getDay();
  // If Sunday (0), we want the previous Monday (-6)
  // If Monday (1), we want today (0 diff)
  // If Tuesday (2), we want yesterday (-1 diff)
  const diff = d.getDate() - (day === 0 ? 6 : day - 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().split('T')[0];
}
