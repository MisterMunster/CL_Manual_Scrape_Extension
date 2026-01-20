# Craigslist Scraper Chrome Extension

A robust, manual-workflow Chrome Extension for scraping "For Sale" listings from Craigslist and exporting them directly to Google Sheets.

## Features

*   **Reliable Scanning:** Uses a manual scan button to capture visible items, bypassing complex anti-bot pagination locks.
*   **Duplicate Prevention:** Automatically detects and ignores items you've already scanned in your current session.
*   **"Last Record" Tracker:** Displays the last item scanned so you know exactly where to scroll to next.
*   **Google Sheets Export:** One-click export to a Google Sheet via a Google Apps Script Web App.

## Installation

1.  Clone or download this repository.
2.  Open Chrome and go to `chrome://extensions/`.
3.  Enable **Developer mode** in the top right.
4.  Click **Load unpacked**.
5.  Select the folder containing this project.

## How to Use

1.  Go to a Craigslist search results page (e.g., `seattle.craigslist.org/search/msa`).
2.  Click the extension icon.
3.  Click **Scan Page**. The extension will capture all visible listings (usually ~120).
4.  Look at the **"Last Record Scanned"** box in the popup.
5.  Scroll down the Craigslist page until you pass that item.
6.  Click **Scan Page** again.
    *   *Note: The extension automatically ignores duplicates, so you don't feature to be precise with your scrolling.*
7.  Repeat until you have all the items you need.
8.  Click **Export to Sheets**.

---

## Google Sheets Setup (Required for Export)

To enable the "Export to Sheets" button, you need to set up a simple Google Apps Script.

1.  Create a new **Google Sheet**.
2.  Go to **Extensions** > **Apps Script**.
3.  Delete any code in the editor and paste the following:

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  
  // Add headers if sheet is empty
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Title", "Price", "URL", "Date Scanned"]);
  }
  
  var rows = [];
  var timestamp = new Date();
  
  for (var i = 0; i < data.length; i++) {
    var item = data[i];
    rows.push([item.title, item.price, item.url, timestamp]);
  }
  
  if (rows.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  }
  
  return ContentService.createTextOutput(JSON.stringify({"status": "success", "count": rows.length}))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4.  Click **Deploy** (blue button top right) > **New deployment**.
5.  Click the **Select type** gear icon > **Web app**.
6.  Configure the settings:
    *   **Description:** Craigslist Scraper
    *   **Execute as:** Me (your email)
    *   **Who has access:** **Anyone** (This is critical so the extension can send data without OAuth login).
7.  Click **Deploy**.
8.  **Copy the Web App URL** (it starts with `https://script.google.com/macros/s/...`).
9.  Paste this URL into the extension's **"Google Apps Script URL"** field and click **Save**.

You are now ready to export!
