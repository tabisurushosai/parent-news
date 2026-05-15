import { feeds } from '../lib/feeds.js';
import { parseRSS } from '../lib/parser.js';
import { storage } from '../lib/storage.js';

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
      const xml = await response.text();
      console.log(`Fetched ${feed.name}: ${xml.length} bytes`);
      
      const articles = parseRSS(xml);
      articles.forEach(a => {
        a.source = feed.name;
        a.category = feed.category;
      });
      allNewArticles = allNewArticles.concat(articles);
    } catch (error) {
      console.error(`Failed to fetch ${feed.name}:`, error);
    }
  }
  
  if (allNewArticles.length > 0) {
    await storage.addArticles(allNewArticles);
    console.log(`Saved ${allNewArticles.length} articles to storage.`);
  }
}
