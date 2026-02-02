# Audio Batch Processor - User Guide

## Overview
This application takes a folder of .wav files from Google Drive, transcribes the spoken name, generates a phonetic spelling, logs this into a Google Sheet, and moves the processed file to a 'Done' folder.

## Setup Instructions

### 1. Google Cloud Credentials
You need a `service_account.json` file.
1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Create a new project.
3.  Enable **Google Drive API** and **Google Sheets API**.
4.  Go to **IAM & Admin > Service Accounts**.
5.  Create a Service Account, give it 'Editor' access (optional but easiest for testing).
6.  Click on the service account > **Keys** > **Add Key** > **Create new key** (JSON).
7.  Save the downloaded file as `service_account.json` (or any name) on your computer.

### 2. Share Resources
You must share your Drive Folders and Google Sheet with the Service Account email (found inside the JSON file, e.g., `account@project.iam.gserviceaccount.com`).
- **Input Folder:** Share with Editor access.
- **Done Folder:** Share with Editor access.
- **Google Sheet:** Share with Editor access.

### 3. Run the App
I have set up a virtual environment for you. Run the following command in your terminal:

```powershell
.\venv\Scripts\python main.py
```

### 4. Using the App
1.  **Service Account JSON**: Browse and select your `service_account.json` file.
2.  **Input Drive Folder ID**: Paste the ID from the URL of your input folder (e.g., `1aBcDeFgHiJkLmNoP...`).
3.  **Done Drive Folder ID**: Paste the ID of the destination folder.
4.  **Google Sheet ID**: Paste the ID from your Google Sheet URL.
5.  Click **Batch Process**.

## Verification
- Check the log window in the app for progress.
- Verify the spreadsheet has new rows.
- Verify files moved from Input to Done.
