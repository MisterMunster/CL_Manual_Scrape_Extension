# Craigslist Manual Scraper Chrome Extension

A robust, "unblockable" Chrome Extension designed to scrape "For Sale" listings from Craigslist. Unlike fully automated bots that get blocked after a few hundred items, this extension utilizes a **human-assisted manual workflow** to safely and reliably capture thousands of listings without triggering anti-bot protections.

## 🚀 Why Use This Extension?

*   **Bypass the 360-Item Limit:** Craigslist's API blocks automated requests after ~360 items. This extension relies on *you* scrolling the page, which is treated as legitimate traffic.
*   **Duplicate Prevention:** Smart logic automatically tracks every URL you've scanned in the current session. If you scan the same area twice, it simply ignores the duplicates.
*   **"Last Record" Tracker:** The popup remembers the last specific item you successfully scanned, so you always know exactly where to scroll to next.
*   **Direct to Sheets:** Export your curated list directly to Google Sheets with one click.

---

## 🛠️ Installation

Since this is a custom tool, you will install it via Chrome's Developer Mode:

1.  **Download Code:** Clone this repository or download the ZIP and extract it to a folder (e.g., `Documents/CL_Manual_Scrape_Extension`).
2.  **Open Extensions:** In Google Chrome, navigate to `chrome://extensions/`.
3.  **Enable Developer Mode:** Toggle the switch in the top-right corner.
4.  **Load Extension:**
    *   Click the **Load unpacked** button (top-left).
    *   Select the folder containing the extension files (`manifest.json`, `popup.html`, etc.).
5.  **Pin it:** Click the puzzle piece icon in your Chrome toolbar and pin the **Craigslist Scraper** for easy access.

---

## ⚙️ Configuration: Connect to Google Sheets

To use the "Export to Sheets" feature, you need to set up a free Google Apps Script Web App. This serves as the bridge between the extension and your spreadsheet.

### Step 1: Create the Script
1.  Create a new **Google Sheet**.
2.  In the menu, go to **Extensions** > **Apps Script**.
3.  Delete any existing code in the editor (`function myFunction...`).
4.  Copy and paste the following code entirely:

```javascript
function doPost(e) {
  // 1. Get the active sheet
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // 2. Parse the incoming JSON data from the extension
  var data = JSON.parse(e.postData.contents);
  
  // 3. Add headers if the sheet is empty
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Title", "Price", "URL", "Date Scanned"]);
    sheet.getRange(1, 1, 1, 4).setFontWeight("bold"); // Optional styling
  }
  
  // 4. Prepare the rows
  var rows = [];
  var timestamp = new Date();
  
  for (var i = 0; i < data.length; i++) {
    var item = data[i];
    rows.push([
      item.title, 
      item.price, 
      item.url, 
      timestamp
    ]);
  }
  
  // 5. Write to sheet in bulk (much faster than one by one)
  if (rows.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  }
  
  // 6. Return success message
  return ContentService.createTextOutput(JSON.stringify({"status": "success", "count": rows.length}))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### Step 2: Deploy as Web App
1.  Click the blue **Deploy** button (top right) -> **New deployment**.
2.  Click the **Select type** gear icon (next to "Select type") -> **Web app**.
3.  **Configuration (Critical):**
    *   **Description:** (Any name, e.g., "CL Scraper Hook")
    *   **Execute as:** **Me** (your email address).
    *   **Who has access:** **Anyone** (This allows the Chrome Extension to send data without requiring a complex Google login flow).
4.  Click **Deploy**.
5.  **Copy the Web App URL**. It will look like: `https://script.google.com/macros/s/LONG_STRING_OF_CHARACTERS/exec`.

### Step 3: Save in Extension
1.  Open the Chrome Extension popup.
2.  Paste the URL into the **"Google Apps Script URL"** field.
3.  Click **Save**.

---

## 📖 How to Use: The "Scan & Scroll" Workflow

The extension works by reading exactly what is visible on your screen (or strictly speaking, in the page's HTML list at that moment).

1.  **Page Setup:** Go to Craigslist and perform your search (e.g., "musical instruments" in "Seattle"). Ensure you are in **List** or **Gallery** view.
2.  **Initial Scan:**
    *   Click the extension icon.
    *   Click **Scan Page**.
    *   You will see the "Preview" count go up (usually ~120 items).
3.  **The Scroll:**
    *   Look at the grey box labeled **"Last Record Scanned"**. Note the title of that item.
    *   Go back to the Craigslist web page.
    *   Scroll down until you find that specific item.
    *   Scroll **past** it so the *next* set of 120 items loads.
4.  **Repeat:**
    *   Click **Scan Page** again.
    *   The extension will find the new items. Since it ignores duplicates, you don't need to be pixel-perfect. If you overlap by 10 items, it will simply discard the 10 you already have and add the 110 new ones.
5.  **Finish:**
    *   Repeat until you reach the end of the results or have enough data.
    *   Click **Export to Sheets**.

---

## ❓ Troubleshooting

**"The 'Google Apps Script URL' didn't save."**
*   Make sure you clicked the **Save** button next to the input field, not just pasted it. You should see a "Saved!" message.

**"I scanned 5 times but the count didn't go up."**
*   You probably didn't scroll far enough. The extension dedupes by URL. If you are still looking at the same 120 items, clicking Scan won't add anything new. Scroll down further!

**"Export Failed."**
*   Check your Google Apps Script deployment. Did you set **"Who has access"** to **"Anyone"**? If set to "Only myself", the extension (which runs as an anonymous internet request) will be blocked.

**"Can I clear the list and start over?"**
*   Yes. Click the red **Clear Data** button in the popup to wipe the memory and start a fresh list.

---

## 🔒 Privacy & Permissions

*   **Storage Permission:** Used locally on your machine to remember your "scanned items" so you don't lose them if you close the popup.
*   **Active Tab Permission:** The extension only runs on the page when you click "Scan Page". It does not track your browsing history.
*   **No External Servers:** Data goes directly from your browser to your Google Sheet. It describes *no* intermediate servers.
