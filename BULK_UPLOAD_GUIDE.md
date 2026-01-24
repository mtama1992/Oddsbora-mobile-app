# Bulk Upload Predictions Guide

## Overview

The admin panel now supports bulk uploading of predictions via CSV files. This allows you to add multiple predictions at once instead of entering them manually one by one.

## How to Use

### 1. Download the Template

Click the **"Download Template"** button in the Bulk Upload section to get a sample CSV file with the correct format.

### 2. Fill in Your Predictions

Open the downloaded template in Excel, Google Sheets, or any spreadsheet application and fill in your predictions:

| Column          | Description                    | Example    | Required                        |
| --------------- | ------------------------------ | ---------- | ------------------------------- |
| Home Team       | Name of the home team          | Simba SC   | Yes                             |
| Away Team       | Name of the away team          | Yanga SC   | Yes                             |
| Match Date      | Date in YYYY-MM-DD format      | 2026-01-25 | Yes                             |
| Match Time      | Time in HH:MM format (24-hour) | 18:00      | Yes                             |
| Category        | Must match existing categories | Sure Odd   | Yes                             |
| Prediction Type | Type of prediction             | Home Win   | Yes                             |
| Odds            | Betting odds                   | 2.35       | Yes                             |
| Confidence      | High, Medium, or Low           | High       | No (defaults to Medium)         |
| Is Free         | Yes or No                      | No         | No (defaults based on category) |

### 3. Available Categories

Make sure your Category column uses one of these exact names:

- **Sure Odd**
- **Over 2.5**
- **Over 1.5**
- **Premium**
- **Admin Special**
- **Free Prediction**

> **Note:** If you select "Free Prediction" as the category, the prediction will automatically be marked as free, regardless of the "Is Free" column.

### 4. Upload Your File

1. Click the **"Upload CSV"** button
2. Select your filled-in CSV file
3. Wait for the upload confirmation

### 5. Review Results

After upload, you'll see:

- ✅ **Success message** showing how many predictions were uploaded
- ⚠️ **Error count** if any rows had issues
- Details of any validation errors in the browser console

## Example CSV Content

```csv
Home Team,Away Team,Match Date,Match Time,Category,Prediction Type,Odds,Confidence,Is Free
Simba SC,Yanga SC,2026-01-25,18:00,Sure Odd,Home Win,2.35,High,No
Manchester United,Liverpool,2026-01-26,20:00,Over 2.5,Over 2.5 Goals,1.85,High,No
Barcelona,Real Madrid,2026-01-27,21:30,Premium,Both Teams To Score,1.75,Medium,No
Chelsea,Arsenal,2026-01-28,19:45,Free Prediction,Away Win,3.20,Low,Yes
```

## Common Errors and Solutions

### "Invalid category"

- **Problem:** Category name doesn't match existing categories
- **Solution:** Use exact category names listed above (case-sensitive)

### "No valid data found in file"

- **Problem:** CSV file is empty or improperly formatted
- **Solution:** Make sure you have data rows below the header row

### "X rows had errors"

- **Problem:** Some rows have missing required fields
- **Solution:** Check that all required columns (Home Team, Away Team, Date, Time, Category, Prediction Type, Odds) are filled in

## Tips for Best Results

1. **Keep the header row:** Don't delete or modify the first row with column names
2. **Use consistent date format:** Always YYYY-MM-DD (e.g., 2026-01-25, not 25/01/2026)
3. **Use 24-hour time format:** 18:00, not 6:00 PM
4. **Check category spelling:** Categories are case-sensitive
5. **Save as CSV:** Make sure to save as .csv format, not .xlsx or other formats
6. **Test with small batches first:** Upload 5-10 predictions first to test before uploading hundreds

## Validation Rules

The system will validate each row and:

- ✅ Accept rows with all required fields correctly filled
- ⚠️ Skip rows with missing required data
- ⚠️ Skip rows with invalid categories
- ⚠️ Default confidence to "Medium" if not specified or invalid
- ✅ Automatically set "Is Free" to Yes for "Free Prediction" category

## Need Help?

If you encounter issues:

1. Check the browser console (F12) for detailed error messages
2. Download a fresh template and compare your file format
3. Make sure there are no extra spaces or special characters in your data
4. Verify that your CSV file encoding is UTF-8
