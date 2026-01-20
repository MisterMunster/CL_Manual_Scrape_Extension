document.addEventListener('DOMContentLoaded', () => {
    const scanBtn = document.getElementById('scanBtn');
    const clearBtn = document.getElementById('clearBtn');
    const exportBtn = document.getElementById('exportBtn');
    const webhookInput = document.getElementById('webhookUrl');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const saveStatus = document.getElementById('saveStatus');
    const resultsTableBody = document.querySelector('#resultsTable tbody');
    const itemCountSpan = document.getElementById('itemCount');
    const exportStatus = document.getElementById('exportStatus');
    const lastRecordTitle = document.getElementById('lastRecordTitle');

    // Load saved settings and data
    chrome.storage.sync.get(['webhookUrl'], (result) => {
        if (result.webhookUrl) {
            webhookInput.value = result.webhookUrl;
        }
    });

    chrome.storage.local.get(['scannedItems'], (result) => {
        if (result.scannedItems && Array.isArray(result.scannedItems)) {
            updateTable(result.scannedItems);
        }
    });

    // Save settings
    saveSettingsBtn.addEventListener('click', () => {
        const url = webhookInput.value.trim();
        chrome.storage.sync.set({ webhookUrl: url }, () => {
            saveStatus.textContent = "Saved!";
            setTimeout(() => { saveStatus.textContent = ""; }, 2000);
        });
    });

    // Clear Data
    clearBtn.addEventListener('click', () => {
        chrome.storage.local.set({ scannedItems: [] }, () => {
            updateTable([]);
            exportStatus.textContent = "Data cleared.";
            setTimeout(() => { exportStatus.textContent = ""; }, 2000);
        });
    });

    // Scan Page
    scanBtn.addEventListener('click', () => {
        scanBtn.disabled = true;
        scanBtn.textContent = "Scanning...";

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length === 0) {
                scanBtn.disabled = false;
                scanBtn.textContent = "Scan Page";
                return;
            }

            chrome.tabs.sendMessage(tabs[0].id, { action: "scan_page" }, (response) => {
                scanBtn.disabled = false;
                scanBtn.textContent = "Scan Page";

                if (chrome.runtime.lastError) {
                    console.error(chrome.runtime.lastError);
                    alert("Could not scan page. Make sure you are on a Craigslist page and refresh if you just installed the extension.");
                    return;
                }

                if (response && response.data) {
                    const newItems = response.data;

                    // Fetch existing items to append
                    chrome.storage.local.get(['scannedItems'], (result) => {
                        let currentItems = result.scannedItems || [];

                        // Deduplicate based on URL
                        // This Set helps us instantly check if we already have a URL
                        const existingUrls = new Set(currentItems.map(i => i.url));
                        let addedCount = 0;

                        newItems.forEach(item => {
                            // Only add if URL is NOT in our set
                            if (!existingUrls.has(item.url)) {
                                currentItems.push(item);
                                addedCount++;
                            }
                        });

                        // Save back to storage
                        chrome.storage.local.set({ scannedItems: currentItems }, () => {
                            updateTable(currentItems);
                            exportStatus.textContent = `Added ${addedCount} new items.`;
                        });
                    });
                }
            });
        });
    });

    // Update Table
    function updateTable(data) {
        resultsTableBody.innerHTML = '';
        itemCountSpan.textContent = data.length;

        // Update Last Record Field
        if (lastRecordTitle) {
            if (data.length > 0) {
                const lastItem = data[data.length - 1];
                lastRecordTitle.textContent = lastItem.title;
                lastRecordTitle.title = lastItem.title; // Tooltip
            } else {
                lastRecordTitle.textContent = "(None)";
            }
        }

        // Limit preview to last 100 items to keep popup performant if list is huge
        const displayData = data.slice(-100);

        displayData.forEach(item => {
            const row = document.createElement('tr');

            const titleCell = document.createElement('td');
            titleCell.textContent = item.title;

            const priceCell = document.createElement('td');
            priceCell.textContent = item.price;

            const linkCell = document.createElement('td');
            const link = document.createElement('a');
            link.href = item.url;
            link.textContent = item.url;
            link.target = "_blank";
            linkCell.appendChild(link);

            row.appendChild(titleCell);
            row.appendChild(priceCell);
            row.appendChild(linkCell);

            resultsTableBody.appendChild(row);
        });

        if (data.length > 0) {
            exportBtn.disabled = false;
        } else {
            exportBtn.disabled = true;
        }
    }

    // Export to Sheets
    exportBtn.addEventListener('click', () => {
        const url = webhookInput.value.trim();
        if (!url) {
            exportStatus.textContent = "Error: Please save a Web App URL first.";
            return;
        }

        // Get ALL items from storage, not just the displayed ones
        chrome.storage.local.get(['scannedItems'], (result) => {
            const allItems = result.scannedItems || [];
            if (allItems.length === 0) {
                exportStatus.textContent = "Nothing to export.";
                return;
            }

            exportBtn.disabled = true;
            exportBtn.textContent = "Exporting...";
            exportStatus.textContent = "";

            fetch(url, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(allItems)
            })
                .then(() => {
                    exportStatus.textContent = `Exported ${allItems.length} items!`;
                    exportBtn.textContent = "Export to Sheets";
                    exportBtn.disabled = false;
                })
                .catch(err => {
                    console.error(err);
                    exportStatus.textContent = "Export failed. Check console.";
                    exportBtn.textContent = "Export to Sheets";
                    exportBtn.disabled = false;
                });
        });
    });
});
