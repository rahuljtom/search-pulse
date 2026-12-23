# Search Pulse

A dashboard for daily Google rankings, built on a Google Sheet and the CSV that Semrush Position Tracking exports. There is no server and no Semrush API key.

- **Overview:** what entered and left the top 10, the biggest gains and drops, and a heat grid
- **Flags:** keywords 10 or more places below their usual rank two days in a row, with the likely cause: a lost AI Overview citation, a different page ranking, or a plain drop
- **All keywords:** every keyword by day, with the page that ranked and the rank a week earlier
- **Import:** drop in the daily CSV. The sheet gets a new dated tab and a new column in your main tab

## Try the demo

**[Open the demo](https://rahuljtom.github.io/search-pulse/)**, or download this repository and open `index.html`. It uses made-up data for example.com. To try an import, use `sample/sample_rankings_overview_20261217.csv`. Demo imports stay in your browser.

## Set it up with your own data

You need a Google account and a Semrush Position Tracking campaign.

1. **Make the sheet.** Create a Google Sheet with a tab named `Primary Keyword Tracking`. Put `Cohort`, `Keyword` and `KV` (monthly searches) in A1 to C1, and your keywords below. `sample/keywords.csv` shows the layout.
2. **Add the script.** In the sheet, open **Extensions > Apps Script**. Replace the contents of `Code.gs` with `sheet-script/Code.gs`. Add an HTML file named `App` and replace its contents with `sheet-script/App.html`.
3. **Set your site.** At the top of `Code.gs`, change `SITE` to the address you track, such as `https://www.yoursite.com`. Use the same `www` or non-`www` form as your landing pages.
4. **Deploy.** Choose **Deploy > New deployment > Web app**. Set **Execute as** to **Me**, and choose who has access. Google asks you to approve access to this spreadsheet and to see your email address.
5. **Add your first day.** Open the web app link and choose a CSV. In Semrush, export the rankings overview from Position Tracking for one day, with no filters on.

After changing `Code.gs` or `App.html`, go to **Deploy > Manage deployments**, edit the deployment and choose a new version. The link stays the same.

## Who can see and change what

- Anyone you give access to in step 4 can see every keyword and rank in the sheet. **Anyone** makes it public.
- Only the account that deployed it can upload. Others can look.
- The script is limited to the spreadsheet it lives in (`@OnlyCurrentDoc`).
- An upload only adds. If a day already exists with different ranks, the old tab stays and the new one sits beside it.
- The page loads the Geist font from Google Fonts.

## Good to know

- Tabs must be named like `17 December`. Uploads do this for you.
- Reading the sheet takes longer as days build up: about 30 seconds for 70 days of 550 keywords. After that the page opens from a saved reading and refreshes in the background.
- The export must have Semrush's standard rankings overview columns.

## Change the code

Python 3 and Node are enough. There are no packages to install.

```bash
python3 src/build.py   # rebuilds index.html and sheet-script/App.html
node test/test.js      # checks the sheet script against a stand-in spreadsheet
node sample/make.js    # remakes the demo data
```

| Path | What it is |
|---|---|
| `src/engine.js` | The flag rule and likely causes |
| `src/model.js` | Turns the sheet into days and keywords |
| `src/app.js`, `src/style.css` | The dashboard |
| `src/boot.js` | Loads the data when hosted |
| `sheet-script/` | The two files to paste into Apps Script |

## License

MIT. Not affiliated with or endorsed by Semrush or Google.
