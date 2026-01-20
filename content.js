// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "scan_page") {
        const data = scrapeData();
        sendResponse({ data: data });
    }
});

function scrapeData() {
    const items = [];
    // Prioritize the cleanest list selector first, fallback to others
    let rows = document.querySelectorAll('.cl-search-result, .gallery-card, .result-row, li.cl-static-search-result');

    const seenUrls = new Set();

    rows.forEach(row => {
        // Title & Link
        const titleElement = row.querySelector('.posting-title, .result-title');
        const linkElement = row.querySelector('a.posting-title, a.result-title, a.result-image');
        let priceElement = row.querySelector('.priceinfo, .result-price');

        // Fallback for price
        if (!priceElement) {
            const allEls = row.querySelectorAll('*');
            for (let el of allEls) {
                if (el.textContent.trim().startsWith('$') && el.children.length === 0) {
                    priceElement = el;
                    break;
                }
            }
        }

        const title = titleElement ? titleElement.innerText.trim() : 'N/A';
        const price = priceElement ? priceElement.innerText.trim() : 'N/A';
        let url = 'N/A';

        if (linkElement && linkElement.href) url = linkElement.href;
        else if (titleElement && titleElement.href) url = titleElement.href;

        if (title !== 'N/A' && url !== 'N/A') {
            if (!seenUrls.has(url)) {
                seenUrls.add(url);
                items.push({ title, price, url });
            }
        }
    });

    return items;
}
