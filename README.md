# KSEB Sub Engineer Study App
Offline web app (PWA). Plain HTML/CSS/JS: no server, no packages, so no requirements.txt.
Chosen over Streamlit because Streamlit needs a running server, does not work offline on a phone,
and free hosting does not reliably keep local files.

## Run on a laptop
`python -m http.server 8000`, then open http://localhost:8000

## Publish with GitHub Pages
1. Create a repository on github.com (free Pages needs it to be public).
2. In this folder: `git init`, `git add .`, `git commit -m "First version"`, `git branch -M main`,
   `git remote add origin <repository URL>`, `git push -u origin main`
3. Repository Settings > Pages > Deploy from a branch > main, / (root).

## iPhone
Open the Pages address in Safari > Share > Add to Home Screen. Use that icon from then on;
it may keep its data separately from the Safari tab.

## Backup and restore
Progress is stored only on that device and does not sync. Review > Backup (JSON) every week and keep
the file in iCloud Drive or OneDrive. Restore it with the file button. This also moves progress between devices.

## Updating
Edit files, change the version in sw.js (kseb-1 to kseb-2), commit and push, then close and reopen the app twice.
Updates do not erase progress. `build.py` regenerates data.json and icons from the Excel tracker
(needs openpyxl and pillow; edit the path at the top).

## Version 2: Exam room and Gemini
Create an API key in Google AI Studio and paste it under Exam > Gemini settings. Never commit it to GitHub.
Generating needs internet; a saved set works offline. A full mock makes six requests and may hit free-tier limits.
Google may use free-tier prompts to improve its products. If the model name stops working, change it in settings.

To upgrade an existing install: back up first, replace the files in your repository, commit and push,
then close and reopen the app twice.
