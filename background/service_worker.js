import { feeds } from '../lib/feeds.js';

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
  for (const feed of feeds) {
    try {
      const response = await fetch(feed.url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const xml = await response.text();
      console.log(`Fetched ${feed.name}: ${xml.length} bytes`);
      // parsing logic will be in lib/parser.js and called in T006
    } catch (error) {
      console.error(`Failed to fetch ${feed.name}:`, error);
    }
  }
}
