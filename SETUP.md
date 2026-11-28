# Maqala evaluation portal: setup guide

About 45 minutes the first time. You need: the **dissertations.marol@jameasaifiyah.edu** account, a **GitHub** account, and a Chrome browser.

## What to do now, in one list

1. **Unzip** `maqala-portal.zip` on your computer. You will use two folders: `apps-script` and `site`. (`tests` is only my proof that it works.)
2. **Step 1**: make the spreadsheet, paste `Code.gs` and `appsscript.json` into its Apps Script, run **setupSpreadsheet** once.
3. **Step 2**: type your teachers and students into the two tabs (or run *Add sample data* first to try it).
4. **Step 3**: make one Drive folder per year for the theses, and register each on the dashboard's **Years** page.
5. **Step 4**: create the Google sign-in (Client ID) and paste it into the `settings` tab.
6. **Step 5**: deploy the script as a web app and copy the `/exec` address.
7. **Step 6**: put that address and the Client ID into `site/config.js`.
8. **Step 7**: upload the contents of `site` to a GitHub repository and switch on GitHub Pages.
9. **Step 8**: run *Check my data*, then open the site and try it as the office and as one teacher.
10. **Email look (optional)**: Step 9 gives the reminder emails the Jamea Saifiyah layout with your banner picture.

**Which account?** The first steps below say *dissertations.marol@* because that is where I started. If the portal is to be owned by another account (for example a.haidermota@) and send its emails as the dissertations address, read **Starting again under a new owner** near the end of this guide first. It repeats the whole set-up in order.

I cannot sign in to your Google or GitHub accounts, so these ten actions are yours. If any step shows something unexpected, send me a screenshot of that step and I will tell you the next click.

## What is in this folder

| Folder | What it is | Where it goes |
|---|---|---|
| `apps-script/Code.gs` and `appsscript.json` | The back end. It reads and writes the spreadsheet, serves the PDFs from Drive, checks sign-ins and sends reminder emails. | Pasted into Apps Script (Step 1) |
| `site/` | The website evaluators and the office open. | Uploaded to GitHub Pages (Step 7) |
| `tests/` | Automatic tests I ran (189 on the back end, 235 in a real browser). You do not need them. | Nowhere |

How the pieces fit: the website on GitHub talks to the Apps Script, which runs as the dissertations account. Evaluators never touch the spreadsheet or the Drive folder. They only see their own students through the website.

---

## Step 1. Create the spreadsheet and paste the code

1. Sign in to Google as **dissertations.marol@jameasaifiyah.edu**. Everything below is done with this account, because the web app will run as whoever deploys it.
2. Create a new Google Sheet. Name it *Maqala evaluation portal*.
3. Menu **Extensions > Apps Script**.
4. Delete what is in `Code.gs` and paste the whole of `apps-script/Code.gs` from this folder. Press save.
5. Click the gear (**Project Settings**) and tick **Show "appsscript.json" manifest file in editor**. Go back to the editor, open `appsscript.json`, replace its contents with `apps-script/appsscript.json` and save.
6. Choose the function **setupSpreadsheet** in the toolbar and press **Run**. Google asks you to authorise: *Review permissions*, choose the account, *Advanced > Go to project (unsafe)*, *Allow*. That warning is normal for a script you wrote yourself.
7. Return to the spreadsheet. Six tabs now exist: `teachers`, `students`, `years`, `results`, `settings`, `log`. A menu **Maqala portal** also appears (reload the page if it does not).

You can run *Maqala portal > Set up or repair tabs* again at any time. It never deletes data.

## Step 2. Fill the teachers and students tabs

**teachers** (one row per teacher in the branch; the office can assign anyone to any student)

| teacher_its | teacher_name | email | role | active | gender | mobile | age |
|---|---|---|---|---|---|---|---|
| 20123456 | Name | name@jameasaifiyah.edu | evaluator | yes | F | +91 90000 00000 | 44 |

* `email` is what they sign in with. Sign-in is allowed only for emails in this tab (and for the administrators listed under *Using it > The dissertations office*).
* `role`: `evaluator`, or `admin` to give a teacher full office rights.
* `active`: `yes` or leave blank. `no` switches the person off without deleting them.
* `gender`, `mobile`, `age` are optional and are only for the office's **Assign** page. Evaluators never see them. The portal finds a column by its heading, wherever it sits, and accepts `Gender`/`Sex`, `Mobile`/`Mobile No`/`Phone`/`WhatsApp`, `Age`. Gender may be written `M`, `F`, `Male` or `Female` (anything else is reported by *Check my data*). Other columns of your own are ignored, so you can keep them.

**students** (one row per student; you can paste hundreds of rows)

| year | student_its | trno | student_name | topic | evaluator_1_its | evaluator_2_its | evaluator_3_its | evaluator_4_its | evaluator_5_its | Takhassus | Mushrif Name | Idara Evaluator |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | 60430705 | 25710 | Name | (leave empty) | 20123456 | 20123457 | | | | Fiqh | (your own) | 20123458 |

This is the layout of the office's own sheet. The order of columns does not matter; only the headings do.

* The evaluator columns hold the **teacher_its** from the teachers tab. A student can have **up to five evaluators** (`evaluator_1_its` to `evaluator_5_its`) **plus an Idara evaluator** (the `Idara Evaluator` column), six in all. The Idara evaluator is an ordinary evaluator in every way (their own marks, comments, reminders and place in the comparison); the portal only labels them *Idara evaluator*. The cell holds an **ITS**, not a name. If your `Idara Evaluator` cells hold names, replace them with ITS numbers (the Assign page does it for you); *Check my data* lists any cell whose ITS is not in the teachers tab. A teacher can hold only one of the six places for the same student. You can fill them by hand, or leave them empty and use the dashboard's **Assign** page (below).
* `year` says which year's folder holds this student's PDF (for example `2026`). **Leave it empty and the student belongs to the current year.** Use it only for students of other years. Only the plain year, as typed on the Years page, is matched.
* `Takhassus` (the student's specialisation) is optional and is **shown**: to the evaluator on the student's card, in the reader's top bar and in the result table, and to the office in the student table, the Assign page, the student report and the CSV export. Both sides can search by it. The heading can also be written `Takhasus`, `Specialization` or `Specialisation`. Evaluators see only this one extra field.
* `gender`, `mobile`, `age` are optional, as in the teachers tab, and are **office only**. The student's gender drives the *Same gender only* filter on the Assign page.
* Columns the portal does not know, such as `Mushrif Name` and `Idara Evaluator`, are left alone: not shown, not changed, and never sent to evaluators. Tell me if you want either of them displayed.
* `topic` may be empty, and for your sheet it should be. The evaluator then types it in the form and it is saved in the `results` tab (one per evaluator; it is not copied back into the students tab). If you do fill it, the evaluator sees it ready-made and can correct it.
* To add the new columns to a sheet you already have, see *Adding evaluator 4, 5 and the Idara column* below.
* The `results` tab is written by the portal. One row per student and evaluator, with every grade, mark, sub-criterion, the three section totals, the total out of 100 and all comments. Do not edit it by hand.

Tip: *Maqala portal > Add sample data* fills a few fake rows so you can try everything first. Delete them afterwards.

## Step 3. One Drive folder for each year

The maqala department uploads each year's theses into a Drive folder of its own, and you tell the portal which folder belongs to which year. A student's PDF is then looked for only in the folder of that student's `year`, so two years can never be mixed up, even if the same ITS appears in both.

1. In Drive (as the dissertations account, or any account that can add files to the folder) make a folder, for example *Maqala 2026*. Or let the portal make it for you (see *Create a new Drive folder*, below).
2. Make sure **dissertations.marol@jameasaifiyah.edu** can open the folder (it is the account the portal reads with). Share it with the department's uploaders as *Editor*.
3. Copy the address of the folder (or just the long ID after `/folders/`).
4. Open the dashboard, **Years**, type the year (`2026`), paste the folder address, tick *Make it the current year* and press **Save year**. The portal checks that it can open the folder and refuses one that is already used for another year.
   * The same can be done by typing a row into the `years` tab: `year` and `drive_folder_id` (`closed` and `note` are optional).
   * **Create a new Drive folder for this year** makes a folder named *Maqala 2027* in the dissertations account's Drive and registers it in one click. You still open it, share it with the uploaders and drop the PDFs in.
5. After uploading, press **Re-read the Drive folder** on *Files & checks* (or wait five minutes). The Years page shows, for each year, how many students have a PDF and how many are missing.

**If the folder will not open (Drive said 403 or 404).** Work through these in order; the dashboard's *Files & checks* page now shows Google's own reason in brackets, and *Maqala portal > Test Drive access* in the spreadsheet tests every registered folder and says what to fix.

1. **Share the folder with the account that deployed the script**, normally dissertations.marol@jameasaifiyah.edu (the test names it). *Editor* is needed (Viewer is enough to read the PDFs, but evaluators can only upload their checked copies into the folder if the account may add files; *Test Drive access* tells you which). If the folder lives in someone else's Drive, they must share it with this account. For a **Shared Drive**, add the account as a member with *Contributor* or *Content manager* rights. Being able to open the folder in *your own* browser proves nothing: the script opens it as the deploying account, not as you.
2. **The script must be allowed to use Drive.** In Apps Script open `appsscript.json` (Project Settings > *Show "appsscript.json" manifest file in editor*) and check that `oauthScopes` contains `"https://www.googleapis.com/auth/drive"`. If you skipped pasting the manifest in Step 1, paste `apps-script/appsscript.json` now. Then run **Maqala portal > Test Drive access** from the spreadsheet (or run `testDriveAccess` in the editor), press *Review permissions > Allow*, and finally **Deploy > Manage deployments > pencil > Version: New version > Deploy**. A web app keeps using the permissions it had when it was deployed, so this last step matters. A reason such as *insufficient authentication scopes* means this step is missing.
3. **Drive API switched off** (reason `accessNotConfigured`, or *has not been used in project … before*): the message contains a link ending in `?project=<number>`. If you reuse a Client ID from another application, link the script to *that* project: the project number is the first number of the Client ID (`4790857483-xxxx.apps.googleusercontent.com` belongs to project 4790857483). A service account in that project (for example one made for a spreadsheet reader) is not used by this portal and needs no sharing. Open it as the account the script runs as and press **Enable**, then wait a minute or two and test again. If Google says you have no permission, the script is on Apps Script's own hidden project: in your own Cloud project (the one from Step 4) enable **APIs & Services > Library > Google Drive API**, then in Apps Script open **Project Settings > Google Cloud Platform (GCP) Project > Change project**, paste that project's number (shown on its Dashboard), and redeploy a **New version**.
4. **Blocked by the Workspace administrator** (reason `domainPolicy`): ask them to allow Drive API access (Admin console > Apps > Google Workspace > Drive and Docs > Features and Applications).
5. **Wrong folder address.** Paste the folder's address or the long ID after `/folders/`. A link to a *file* is refused.

After fixing, press **Re-read the Drive folder** on *Files & checks*. Evaluators who open a student meanwhile only see "please tell the dissertations office"; the technical reason is shown to the office only.

**The current year** is the one used for students whose `year` cell is empty, and the one evaluators see first. If you never set it, the last year on the list is used. **Close year** (Years page) makes that year read-only for evaluators and stops reminders for it, so you can set a new deadline for the new year without reopening last year's marks. Administrators can still edit a closed year, and **Reopen** undoes it. **Remove** only takes a year off the list. Nothing in Drive or the results tab is deleted.

**The old single folder.** If you set `drive_folder_id` in the `settings` tab (or on the Settings page) in the earlier version, it is still read, and its files fit any year whose own folder has no PDF for that student. You can leave it or clear it once your years are registered.

**File names.** The portal reads the ITS, TRNO and time from the name:

* `Student Pdf Copy_60430705_TRNO_25710_20261105090443.pdf` is read as ITS 60430705, TRNO 25710, 5 Nov 2026 09:04:43.
* The older style `40401849_student_051126223613.pdf` (day month year hour minute second) is also understood.
* If a student has several PDFs in the year's folder, **the newest is used**.
* The sub-folder **Checked files** and any file whose name starts `Checked Copy_` are ignored here: they are evaluators' checked copies (see *Checked copies*, below), never maqalas.
* `.docx` copies and any other file are ignored. The dashboard's *Files & checks* page lists anything it could not match to a student, with the year it was found in.

## Step 4. Create the Google sign-in (OAuth Client ID)

This lets evaluators sign in with their jameasaifiyah.edu account.

1. Go to <https://console.cloud.google.com> with the dissertations account. Create a project named *Maqala portal* (create it **inside the jameasaifiyah.edu organisation** if it offers a choice, so the consent screen can be *Internal*).
2. **APIs & Services > OAuth consent screen**. User type **Internal** (if offered). App name *Maqala evaluation portal*, support email the dissertations account. Save. Nothing else is needed.
3. **APIs & Services > Credentials > Create credentials > OAuth client ID**. Application type **Web application**.
4. Under **Authorised JavaScript origins** add `https://YOURNAME.github.io` (your GitHub user name, no path, no trailing slash). If you use your own domain, add that instead.
5. Create. Copy the **Client ID** (ends with `.apps.googleusercontent.com`).
6. Paste it into the `settings` tab next to `google_client_id`. You will paste the same value into `config.js` in Step 6.

If *Internal* is not offered, choose *External*, add your teachers under *Test users*, or ask the Workspace administrator to publish the app to the organisation.

**Can I reuse the Client ID of another application?** Yes. A Client ID is a public label, not a password: it is visible in any website that uses Google sign-in, and this portal never needs the *client secret*. To reuse one:

1. Open that application's project in Google Cloud, **APIs & Services > Credentials**, and click the OAuth client.
2. Under **Authorised JavaScript origins** add `https://YOURNAME.github.io` (exactly that, no path). It can stay next to the origins already there. Save and allow a few minutes.
3. Paste that Client ID into the `google_client_id` cell of the `settings` tab (as above) and into `config.js` (Step 6).

Things to know: people see that project's consent-screen name when they sign in; if its consent screen is *Internal*, only people in that Workspace organisation can sign in (fine for jameasaifiyah.edu); and the portal only reads the person's verified email, so it does not add any new permission to the other application. If that project belongs to a different Google organisation or an account you do not control, make a new Client ID instead (about two minutes) so you are not depending on someone else's settings.

## Step 5. Deploy the web app

1. In Apps Script: **Deploy > New deployment > gear > Web app**.
2. *Execute as*: **Me (dissertations.marol@jameasaifiyah.edu)**. *Who has access*: **Anyone**.
   * "Anyone" only means the address is reachable. Every request must carry a valid Google sign-in that matches the teachers tab, so strangers get nothing.
   * If the Workspace administrator has blocked "Anyone" for scripts, ask them to allow it for this script.
3. Deploy. Authorise again if asked. Copy the **Web app URL** (ends with `/exec`).
4. Open that URL in a browser. You should see `{"ok":true,"service":"maqala-portal",...}`.

When you later change `Code.gs`, use **Deploy > Manage deployments > pencil > Version: New version > Deploy**. The URL stays the same.

## Step 6. Edit `site/config.js`

Open `site/config.js` in any text editor and fill in two lines:

```js
API_URL: 'https://script.google.com/macros/s/....../exec',
GOOGLE_CLIENT_ID: '1234567890-abc....apps.googleusercontent.com',
```

Leave the rest as it is.

## Step 7. Publish on GitHub Pages

The website is just the files in the `site` folder. GitHub Pages serves them free.

**A. Make the repository**

1. Sign in at <https://github.com>. Click **+** (top right) > **New repository**.
2. Name it, for example `maqala`. Choose **Public** (the site holds no passwords or data; private repositories need a paid plan for Pages). Tick *Add a README file* so the repository is not empty. **Create repository**.

**B. Upload the files**

3. In the repository click **Add file > Upload files**.
4. Open the `site` folder on your computer and select **the files inside it** (`index.html`, `style.css`, `config.js`, `rubric.js`, `core.js`, `form.js`, `reader.js`, `admin.js`, `app.js`) and drag them into the page. Do not drag the `site` folder itself, or the address would need `/site/` in it. `.nojekyll` is a hidden file and may not appear on your computer. The site works without it.
5. Check that you edited `config.js` first (Step 6). Press **Commit changes**.
6. Check the repository's front page: `index.html` must be listed at the top level, next to the README.

**C. Switch on Pages**

7. **Settings** (the repository's, not your account's) > **Pages** (left menu) > under *Build and deployment*: **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, **Save**.
8. Wait one or two minutes and reload that page. A banner *Your site is live at https://YOURNAME.github.io/maqala/* appears. (The **Actions** tab shows the build; a green tick means done.)
9. Open that address. You should see the sign-in page with the Jamea Saifiyah header. Copy the address into the `settings` tab next to `portal_url` (reminder emails link to it).
10. Back in Google Cloud (Step 4) the Authorised JavaScript origin must be **exactly** `https://YOURNAME.github.io`. No `/maqala`, no trailing slash.

If you named the repository `YOURNAME.github.io`, the site is at `https://YOURNAME.github.io/` with no folder name.

**If something looks wrong**

| What you see | What it means and what to do |
|---|---|
| GitHub's *404 There isn't a GitHub Pages site here* | Pages is not on yet, or the branch/folder is wrong (Settings > Pages must show *main* and */ (root)*), or `index.html` sits in a sub-folder. Fix and wait a minute. |
| A blank page, or the page without the dark header and styles | A file did not upload. Check the repository lists all nine files. Hard reload with **Ctrl+Shift+R** (Cmd+Shift+R on a Mac). |
| *This site is not set up yet: API_URL / GOOGLE_CLIENT_ID is missing in config.js* | `config.js` still has the `PASTE_...` text. Open `config.js` in the repository, press the pencil, paste your two values, commit. |
| Google says **Error 400: origin_mismatch** | The address is not listed under *Authorised JavaScript origins*, or has a typo or a path. Add exactly `https://YOURNAME.github.io`, save, wait a few minutes. |
| No Google sign-in button | The Client ID in `config.js` is wrong, or a browser extension is blocking `accounts.google.com`. Try a private window. |
| Signs in, then *not allowed* | The email Google gave is not in the teachers tab, or `active` is `no`. The message shows the email. |
| *Cannot reach the portal* / network error after sign-in | `API_URL` is not the `/exec` address, or the web app is not deployed for **Anyone** (Step 5). After changing `Code.gs`, deploy a **New version**. |
| You uploaded new files but still see the old site | Pages takes a minute or two. Check the Actions tab for a green tick, then hard reload. |
| The site works on the dissertations account but a teacher is refused by Google itself | The consent screen is *External* and the teacher is not a *Test user*, or the Workspace blocks the app. See Step 4. |

If you are stuck, send me a screenshot of **Settings > Pages**, your repository's file list, and the browser's address bar with what the page shows. If the site is public, send me its address and I can open it and tell you what is wrong. I cannot sign in to your GitHub myself.

**Always upload the whole `site` folder.** The website is nine files (`index.html`, `style.css`, `config.js`, `rubric.js`, `core.js`, `form.js`, `reader.js`, `admin.js`, `app.js`) and they must all be from the same download. If you replace only some, or your browser keeps an old copy, the red message *The website files are not all from the same version* appears at the top and names the old file. Replace that file on GitHub, wait a minute, and press Ctrl+Shift+R. Keep your own `config.js`; do not overwrite it with the one from the zip.

## Step 8. Check everything

1. In the spreadsheet: **Maqala portal > Check my data**. It lists problems such as an evaluator ITS that is not in the teachers tab, a duplicate email or an empty setting.
2. Open the site and sign in as the dissertations account. The dashboard opens. The *Files & checks* page shows the same checks, and one line per year folder with the number of PDFs found and any problem opening it.
3. Sign in as a teacher from the teachers tab (use a private window). You should see only their students. Open one: the thesis fills the screen. Move the mouse to the right edge for the rubric and to the left edge for marks and comments (details below).

## Step 9 (optional). The reminder email look

Reminder emails use the Jamea Saifiyah layout: crimson band with the website and the date and time, a banner picture, a crimson title band, then a white box that starts *Baad al-Salaam al-Jaleel,* with the teacher's name. After the student table and the *Open the evaluation portal* button comes a short box, **Marks entry in 6 quick steps** (sign in, pick a student, read the maqala, give marks, sub-criteria are optional, comment and submit). It is kept to one line a step, in the e-mail and in its plain-text copy. To change a word, edit the `HOWTO_STEPS` list just above `reminderEmail_` in Code.gs; text between two `*` is shown bold.

1. Save your banner picture (the campus front elevation with the Jamea logo and the Collegiate II line from the letterhead, **1300 × 400 px**; the e-mail shows it 650 pixels wide) in the GitHub repository next to `index.html`, named exactly `email-banner.png`.
2. On the dashboard open **Settings**, paste its address, for example `https://YOURNAME.github.io/YOUR-REPO/email-banner.png` (for this site: `https://dissertationsmarol.github.io/Maqala-Evaluation/email-banner.png`), under *Reminder email*, and save. Without it the email shows a plain navy banner with the university name.
3. Press **Send me a test email**. It arrives in the dissertations inbox marked *[Test]*, with two sample students, so you can look at it before anyone else gets one.

Notes: the email is sent from the account that deployed the script, not from a no-reply address. The line at the top, *kindly add … to your address book*, always names the address the message really leaves from (the *Send emails as* address when it is set and Gmail accepts it, otherwise the deploying account). To make it show another address, such as the dissertations mailbox, use **Settings > Send emails as** (see *Starting again under a new owner*, part E). I only saw the top of your sample email, so the sign-off wording (*Shukran, Dissertations office*) and the small footer line are my guess. If your office has fixed wording, tell me and I will change it.

## Adding evaluator 4, 5 and the Idara column to a sheet you already have

Your students tab needs two new columns, `evaluator_4_its` and `evaluator_5_its`, and the `Idara Evaluator` column (you already have that one). Three ways to get them; use whichever you prefer. None of them deletes or changes anything you have typed.

1. **The one-time script (recommended).** In Apps Script press **+** beside *Files* > **Script**, name it `UpgradeEvaluatorColumns`, paste all of `apps-script/UpgradeEvaluatorColumns.gs` into it, press Save, choose the function **addEvaluatorColumns** in the toolbar and press **Run** (allow permission the first time). It works alone and does not need the new `Code.gs`. It puts `evaluator_4_its` and `evaluator_5_its` right after your last evaluator column (your other columns, such as Takhassus, move one place to the right, which does no harm because the portal finds columns by heading), keeps your `Idara Evaluator` column, and gives the new columns the same look and ITS drop-down as `evaluator_3_its`. Running it again changes nothing.
2. **Run `setupSpreadsheet`** from the new `Code.gs` (or the *Maqala portal > Set up or repair tabs* menu). It adds any missing column at the end of the headings.
3. **Do nothing.** The first time the office assigns someone to slot 4, 5 or the Idara slot on the Assign page, the portal adds the missing column at the end of the headings by itself.

You can also type the headings by hand: `evaluator_4_its`, `evaluator_5_its`, `Idara Evaluator`, one per column.

## If you already deployed an earlier version

1. Paste the new `Code.gs` over the old one in Apps Script and save. Run **setupSpreadsheet** once. It adds the `years` tab, the `year` column in `students` and the new setting rows, and never deletes data. Your own extra columns (gender, mobile, age, anything else) stay where they are.
2. **Deploy > Manage deployments > pencil > Version: New version > Deploy**. The web app address stays the same.
3. Upload the new files from `site` to the repository, replacing the old ones (`index.html`, `style.css`, `rubric.js`, `core.js`, `form.js`, `reader.js`, `admin.js`, `app.js`). Keep your edited `config.js`. Reload the site with Ctrl+Shift+R.
4. On the dashboard open **Years** and register your folder(s). Until you do, the older single folder from Settings keeps working exactly as before.

---

## Using it

**An administrator who is also an evaluator.** Put that person in the **teachers** tab too, with the same email they sign in with (`role` may be `admin` or `evaluator`; an email listed in Settings > Administrators is an administrator either way), then assign students to them like any teacher. Their top bar then shows both **My evaluations** and **Dashboard**. They land on **My evaluations** if any student is assigned to them, otherwise on the dashboard; once they click one of the two, the portal remembers that choice on that browser. The dashboard also carries a *You are also an evaluator: N students are assigned to you* banner with a button. Being in the students tab as an ITS number is not enough: the sign-in email must be in the teachers tab.

**Evaluators**

* Home lists their students with status and progress. If they have students in more than one year, a **Year** picker appears (it starts on the current year) and each card shows its year. A student of a **closed** year is marked *Closed* and opens read-only. Opening a student shows the thesis **filling the whole window**. For the whole screen with no browser bars, press **Full screen** in the toolbar (or F11).
* **Right edge, the rubric (المعايير).** Rest the pointer on the right edge and the rubric slides in as a temporary look. It goes away when the pointer leaves, and **clicking on the PDF hides it at once**.
* **Left edge, marks entry (إدخال الدرجات).** Rest the pointer on the left edge and the panel slides in. While you are entering marks or typing comments it stays, even if the mouse wanders off. **Clicking on the PDF again hides it** and takes the cursor out of the box. Everything is already saved by then.
* **📌 Keep open · تثبيت** (in the panel's top bar) keeps the marks panel open for as long as you want, and the PDF moves over beside it so you can read and mark together. Press it again and click the PDF to hide it. Esc hides any panel. A pin lasts only for the thesis you are on.
* The toolbar (Back, zoom, page number, deadline) slides away so nothing covers the page. Move the pointer to the small tab at the top centre to bring it back. A small chip at the bottom shows your total, whether it is saved and the page; clicking it opens the marks panel.
* **The page after sign-in is Marks entry · إدخال الدرجات.** Each student card has two buttons. **Marks entry · إدخال الدرجات** (the main, gold one) opens the whole marking form full width, **without downloading the PDF**. **Read PDF · قراءة المقالة** opens the thesis with the same form in its side panels (everything above). At the top of the marking page a bar called **The maqala · المقالة** always offers **Read PDF** (to open the thesis beside the marks), **Download PDF** and **Download Word** (only for files that are in Drive). Press **Marks only** at the top to hide the PDF again. Both views stay in step: a change on one device appears on the other when you switch back to it, or within about half a minute.
* **One continuous page.** There is no separate Comments or Result tab. The marking page runs top to bottom in one go: the topic, then each part (a dark bold header, its criteria and, right after them, that part's own comment box), then the **natija · النتيجة** (the table of every mark and the total, to check), then the **final comprehensive comment · التعليق الشامل النهائي** (with the section comments gathered just above it, and a button to add them to it), then **Submit**. The only other tab is the rubric. There is no marks summary above the comment boxes: the natija is the place to check the marks.
* **Refresh and Reset · تحديث وإعادة ضبط.** At the very bottom, and a **Refresh** button also in the *The maqala* bar at the top. **Refresh entries** first saves what is typed, then loads what the sheet holds right now (for example after working on another device) and says so. **Reset all my marks** asks first (red button, plain words); *Yes* removes this evaluator's whole entry for the student: every mark, sub-criterion, comment, the word count, and the topic they typed (the topic from the sheet comes back). The student then shows as *Not started* for that evaluator and the others' entries are untouched. After the deadline, or in a closed year, an evaluator cannot reset (the button is disabled); the office still can: open the student's evaluation on that evaluator's behalf from the dashboard's student report and use the same button. What was cleared is written to the `log` tab (action `reset`, with the old total and the ten marks) so a mistake can be put back by hand. If the evaluation had already been **submitted**, the Idara address also gets a short *Marks reset* notice saying the earlier receipt no longer applies; a new receipt arrives when the evaluator submits again.
* **Ten numbered dots** sit in the top strip of the form. A dot is dark until that criterion is marked, then takes the grade colour (A green, B blue, C gold, D orange, red). **Tap a dot to jump to that criterion**, so you always see what is still left. Each dot is also read aloud by screen readers as marked or not marked.
* **Phones.** The header is one slim row (Back, the student's name and ITS, the Show PDF switch), so the form gets most of the screen. Buttons are large, double-tap zoom and pull-to-refresh are switched off inside the form, and the student's Takhassus appears at the top of the marks tab. On a tablet or a PC the form on its own keeps a comfortable reading width.
* **Dark, bold part headers and coloured criterion headers.** Each of the three parts starts with a large bold header on a dark background, one colour per part: **Methodology navy, Content plum, Language and formalities teal**. Each of the ten criteria has its own tinted header band in its part's colour, so it is obvious when you move from one topic to the next (apart from these, the five grade colours only appear on the small A to D chips).
* **Sub-criteria sit beside the criterion and are marked Optional · اختياري.** On a desktop the sub-criteria are a column on the **left of the screen**, level with the criterion and its grades. On a phone or a narrow window they sit **below** the criterion. They are always open and always labelled *Optional*: they are an aid, and the mark does not depend on them.
* **A comment box at the end of every part, always open.** After the last criterion of each part there is a full-size box for that part's comments, with its own Dictate button. Nothing to tap first.
* **Download.** The toolbar has a **Download** button. If the Drive folder holds only the PDF it saves the PDF at once; if it also holds a **Word copy** it asks which of the two to save. The same files are one tap away in the **The maqala** bar on the marking page. The file keeps its Drive name.
* Everything saves by itself (grade, marks, sub-criteria, topic, word count and comments). If the connection drops, it keeps the changes and saves them when it returns.
* **Submit final evaluation** tells the office the evaluator is done. They can still edit until the deadline. **It also e-mails a marks entry receipt** with the full record to the Idara address (see *Marks entry receipts to the Idara*, below). The evaluator is told on screen that it was sent.
* The microphone button dictates into a comment, using the browser's own speech recognition (Chrome on PC and Android works best; Arabic and English). It does not appear on browsers that cannot do it.
* Evaluators never see another evaluator's marks or comments.

**The dissertations office** (dashboard)

* **Year picker** (top right): every page below shows one year at a time, starting with the current year. Choose *All years* to see everything. Your choice is remembered in that browser.
* **Progress**: completion bar, deadline, a table per evaluator and a table of students. *Notify all pending* (or *Notify* on one row) emails a reminder that lists that person's pending students and the deadline. *Export CSV* downloads all marks. Click a student to compare evaluators' marks and comments side by side, change their evaluators, or open their PDF to read or mark on their behalf.
* **Analysis**: spread of totals, averages by part and by criterion with grade counts, evaluator averages, and students whose evaluators differ by more than the limit.
* **Years**: the list of years and their Drive folders (Step 3): add or change a year's folder, create a folder, make a year current, close or reopen it, remove it, and see how many students have a PDF.
* **Assign**: choose evaluators from the teachers tab. **Find an evaluator by name**: type part of a name in the box under the title and every evaluator list on the page (the one for several students at once and each student's six lists) shows only matching names; a single match is already chosen in the “apply to selected” list. A name already chosen is never hidden. The same box is in each student's report. Arabic names match whatever the spelling of alef, ya or ta marbuta and with or without vowel marks. Each student row has six drop-downs (Evaluator 1 to 5, and Idara evaluator); a choice is written to the students tab at once. Each name shows the teacher's gender and age and **how many students they already have in that year**, so you can spread the load. *Same gender only* offers only teachers of the student's gender. To give one evaluator to many students, tick the students (or *Select all matching*), choose the slot and the evaluator under the bar at the top and press **Apply to selected**. A student who already has that evaluator in another slot is skipped and listed. Choosing *clear the slot* removes the evaluator. Assigning never changes marks already entered.
* **Files & checks**: PDFs that match no student, unreadable names, duplicates, TRNO that differs between file name and sheet, students with no PDF, and problems in the sheets.
* **Settings**: the **deadline**, the **administrator emails**, **Send emails as** (optional sender address), the **Idara email** for receipts, the portal address, the older single Drive folder and the disagreement limit.

**Deadline.** Set it in *Settings* (date and time in the script's time zone, Asia/Kolkata). One deadline applies to everyone; for a new year, set a new deadline and **Close** the old year. After it passes, evaluators' forms lock (the server refuses changes too). Administrators can still edit. Clear the field for no deadline.

**Administrators.** Everyone listed in *Settings > Administrators*, plus any teacher with `role = admin`, gets the dashboard and every right. Setup puts the address of the account that deployed the script in that list. By default that account is also an administrator automatically, even if you remove it from the list. **If the deploying account should only be an evaluator** (for example you deployed it from your own account but the dissertations office runs the portal): 1) in *Settings > Administrators* list the real administrators and remove the deploying account's own address, 2) untick *the account that deployed the portal is an administrator* on the same page (or set `owner_is_admin` to `no` in the settings tab), 3) save, 4) add that person to the teachers tab and assign students to them like any teacher. They then see only **My evaluations**. The switch only takes effect while another administrator exists, so the portal can never be left without one; the dashboard's checks page warns if it is switched off with nobody else listed. The script still *runs* as the deploying account (it reads Drive and the spreadsheet as that account, and reminder emails are sent from it), whatever rights that person has on the website.

## Checked copies uploaded by evaluators

An evaluator who marks up the maqala (a PDF with notes, or a Word file with corrections) can upload that file from the marks page. On the page it is the **Upload your checked copy** card, just before **Submit final evaluation**, and there is an **Upload checked file** button in the bar at the top that jumps to it. It is optional and may be used more than once.

* **Where it goes.** Into a sub-folder called **Checked files** inside the Drive folder of the student's year (for example *Maqala 2026 / Checked files*). The portal creates the sub-folder the first time and reuses it afterwards.
* **How it is named,** like the original maqala: `Checked Copy_<evaluator ITS>_TRNO_<student TRNO>_<yyyyMMddHHmmss>.pdf` (or `.docx` / `.doc`), for example `Checked Copy_20000001_TRNO_25710_20261128123045.pdf`. The ITS is the evaluator's, the TRNO the student's, the time is when the file arrived. A student without a TRNO is named `..._ITS_<student ITS>_...` instead. Two uploads never overwrite each other.
* **What is accepted.** PDF or Word, up to **15 MB**, and the content must really be that type. The page and the server both check this and say why in plain words. A bigger PDF can be saved again with a smaller size first.
* **Who may upload.** The evaluator, for their own students, until the deadline (the same lock as marks; a closed year is locked too). The office can upload on an evaluator's behalf at any time. An evaluator sees only their own uploads for the student.
* **The record.** Each upload also adds a row to the new **checked_files** tab (time, student, TRNO, evaluator, file name, size, the original name, year, and a link to the file) and a line to the log. The tab is created by **Maqala portal > Set up / repair sheets**, or by the first upload.
* **What you must do once: let the script write to Drive.** The portal acts as the account that deployed it (dissertations.marol@jameasaifiyah.edu). That account needs **Editor** access to each year's folder (on a Shared Drive: *Contributor* or *Content manager*). If it only has *Viewer*, evaluators see a message saying so and the log tab records `checked  FAILED ...` with Google's reason. **Maqala portal > Test Drive access** now adds a line starting *NOTE* for any folder it can only view.
* **Permissions of the script itself.** The full-Drive permission is already in `appsscript.json` (the portal has always read Drive with it), so no new approval prompt is expected. After pasting the new `Code.gs`, choose **Deploy > Manage deployments > pencil > Version: New version > Deploy**; the web app address stays the same. If Google does ask the deploying account to approve, press **Allow**.
* Resetting an evaluator's marks does **not** remove uploaded files; delete those in Drive if they are not wanted.

## Marks entry receipts to the Idara, and Word copies

**Receipts.** Each time an evaluator presses **Submit final evaluation**, the portal e-mails a receipt to the Idara address. It holds everything the evaluator entered: the student (name, ITS, TRNO, takhassus, year, topic), the evaluator (name, ITS, e-mail, and whether Evaluator 1 to 5 or the Idara evaluator), the time, a receipt number, every criterion with its grade letter and mark, the sub-criteria answers, the word count, the three section totals and the total out of 100, and all the comments. It uses the same Jamea layout as the reminders and leaves from the same sender (see *Send emails as*). A re-submission is sent again, marked *(updated)*. Saving without pressing Submit sends nothing.

1. In the portal open **Settings > Idara email: marks entry receipts**, type the address (several addresses may be separated by commas) and **Save settings**. It is stored in the `idara_email` row of the settings tab, which you may also fill by hand.
2. Until an address is set, the Progress page shows a red note, *No receipts are being sent*, and the log tab records *NOT SENT … no Idara email is set* for every submission, so nothing is lost silently.
3. If an e-mail cannot be sent (for example the daily limit is used up), the evaluator's submission **still stands**. The evaluator sees a short notice, the log tab says why (`receipt … FAILED …`), and the office can send it again: open the student's report on the dashboard and press the evaluator's name under **Marks entry receipt**.
4. The receipt is the office's record, not a copy for the evaluator. The Idara address sees one evaluator's marks per message, and evaluators still never see each other's.

**Word copies.** Put a Word file next to the PDF in the same year folder and the portal offers it under **Download**. It finds it by name, in any of three ways: named like the PDF but ending `.docx` or `.doc` (`Student Pdf Copy_60430705_TRNO_25710_20261105090443.docx`), named like the older pattern (`40401849_student_051126223613.docx`), or any `.docx` / `.doc` whose name contains the student's 8-digit ITS (`maqala 60430705 final.docx`). With several, the newest timestamp wins. Word files with no ITS in the name, such as *instructions.docx*, are ignored and never shown as errors. **Files & checks** shows how many Word files it found. The permission already given to the script covers this, so nothing needs re-authorising. Google Docs (as opposed to uploaded `.docx` files) are not offered.

## Good to know

* **Limits.** Apps Script allows about 1,500 emails a day on a Workspace account (the dashboard stops and tells you if a send would exceed what is left) and starts a few seconds slower after it has been idle. Large PDFs download in 3 MB pieces; a very large file can take up to about half a minute the first time (my estimate, not measured on your network) and then opens at once on that computer.
* **Privacy.** Opened PDFs are kept in that browser for faster reopening (the last six). Signing out clears them. On a shared computer, always sign out.
* **If someone cannot sign in.** The message shows the email Google gave. Check it matches the `email` column in the teachers tab and that `active` is not `no`.
* **If a PDF is missing or the folder shows an error.** See *If the folder will not open* in Step 3. Otherwise open *Files & checks*. Usually the ITS in the file name does not match the students tab, or the file is not in the folder the portal looks at (it searches the year's folder and two levels of sub-folders below it), or the student's `year` cell names a different year from the folder the PDF is in.
* **The rubric.** The wording of all ten criteria and their sub-criteria was typed from your two PDFs. The headings in the source say Methodology 35 and Content 45, but the criteria under them add up to 45 and 35. The portal adds the criteria, so the total is always 100 and section totals read 45 / 35 / 20. Check the wording once against the originals.

## Starting again under a new owner (a.haidermota@) with emails from the dissertations address

### Your three questions, answered first

**1. Can a.haidermota@jameasaifiyah.edu own the portal while the emails go out from dissertations.marol@jameasaifiyah.edu?**
Yes, with one condition. Apps Script always sends mail as the account that deployed the web app. To make the mail *show* the dissertations address, that address must be added to **a.haidermota@'s Gmail as a verified "Send mail as" address**. The portal then sends with that address as the sender and as the Reply-To, so replies land in the dissertations mailbox. This is the new **Settings > Send emails as** box. Two things to know: the mail still passes through a.haidermota@'s Gmail, so copies sit in that account's *Sent* folder and its daily sending allowance is the one used; and if Gmail refuses the address, nothing is lost. The portal sends from a.haidermota@ with the dissertations address as Reply-To and the test email tells you so.

**2. What must I change to replace all the OAuth credentials?**
Three separate things are called "OAuth", and only the first needs a new value:

| What | Where it lives | Do you have to change it? |
|---|---|---|
| **Sign-in Client ID** (the Google sign-in button on the website) | Google Cloud, *Credentials* | Only if you want it under the new owner's project. Then put the new ID in **two** places: the `google_client_id` cell of the `settings` tab and `GOOGLE_CLIENT_ID` in `site/config.js`. The portal never uses a client secret and never uses the service account you saw (allocation-sheets-reader…). Ignore both. |
| **The script's own permission** (what the script may do in Sheets, Drive, Mail) | Granted by the deploying account when it presses *Allow* | **Yes.** The new owner must press Allow once, then you deploy a *new version*. |
| **The Cloud project linked to the script** (where the Drive API is switched on) | Apps Script > Project Settings | **Yes, if the old project belonged to someone else.** Link a project the new owner can open and switch **Drive API** on in it. |

After any new deployment the web address (`/exec`) is new, so `API_URL` in `config.js` changes too. Everyone is asked to sign in again the first time.

**3. Can the dissertations email stay out of the results and be used only for sending?**
Yes. It only needs to be set up as the *Send mail as* address (above). Keep it out of everything else: do **not** put it in the `admin_emails` setting, do **not** give it a row in the `teachers` tab, and do **not** share the spreadsheet or the Drive folders with it. Then it can neither open the dashboard nor see any marks. Only a.haidermota@ and the other administrators you list can.

### The whole job from the beginning

Do all of this **signed in as a.haidermota@ only**. Use a separate Chrome profile or a private window with no other Google account. Most "unknown error" and "403" messages in Apps Script and the Cloud console come from being signed in to two accounts at once.

**A. Give the spreadsheet and the folders to the new owner**

1. From the account that owns the spreadsheet now, share it with a.haidermota@ as **Editor**. Share each year's Drive folder with a.haidermota@ as **Editor** (Viewer would be enough to read the PDFs, but Editor lets evaluators upload their checked copies into the *Checked files* sub-folder).
2. As a.haidermota@, open the spreadsheet and choose **File > Make a copy**. Name it *Maqala portal*. The copy belongs to a.haidermota@ and carries a copy of the script. It has all your teachers, students, marks and years. Nothing is deployed yet.
3. Do not share the copy with dissertations.marol@.

**B. Put in the new code**

1. In the copy: **Extensions > Apps Script**.
2. Open **Code.gs**, select everything, delete it, paste the new `Code.gs` from the `apps-script` folder. Save.
3. Left side **Project Settings** (gear) > tick **Show "appsscript.json" manifest file in editor**. Go back to **Editor**, open `appsscript.json`, replace all of it with the new file. Save. (The new one adds the Gmail sending permission.)
4. Close the Apps Script tab and reload the spreadsheet. The **Maqala portal** menu appears after a few seconds.

**C. Google Cloud (as a.haidermota@)**

1. Open <https://console.cloud.google.com>. **Create project**, name *Maqala portal*, organisation **jameasaifiyah.edu**. Open it and, on the dashboard, note the **Project number** (digits only; not the project ID).
2. **APIs & Services > Library > Google Drive API > Enable.** You do not need to enable the Gmail API: the script uses Apps Script's own Gmail service.
3. **OAuth consent screen** (the newer console calls it *Google Auth Platform*): user type **Internal**, app name *Maqala evaluation portal*, support email a.haidermota@. Save. Nothing else is needed.
4. **Credentials > Create credentials > OAuth client ID > Web application.** Under **Authorised JavaScript origins** add `https://YOURNAME.github.io` (your GitHub user name, no path, no slash at the end). Create and copy the **Client ID**.
5. Back in Apps Script: **Project Settings > Google Cloud Platform (GCP) Project > Change project**, paste the **project number**, **Set project**. If it complains, check that you are signed in as the account that created the project.

**D. Settings and first run**

1. In the spreadsheet, **Maqala portal > Set up / repair sheets** (this runs `setupSpreadsheet`; it is safe to repeat and never duplicates anything). When Google asks, **Review permissions > a.haidermota@ > Advanced > Go to Maqala portal (unsafe) > Allow**.
2. In the `settings` tab set: `google_client_id` = the new Client ID; `portal_url` = your GitHub Pages address; `admin_emails` = the people who should see the dashboard (**not** the dissertations address). Setup already makes the deploying account an administrator. If a.haidermota@ should be an ordinary evaluator instead, set `owner_is_admin` to `no` (the portal keeps at least one other administrator so you cannot lock yourself out).
3. **Maqala portal > Test Drive access**, press Allow if asked. It prints *The script runs as: a.haidermota@jameasaifiyah.edu* and **OK** for every year folder. If it says **FIX**, the message names the cause (usually: share that folder with a.haidermota@, or switch on the Drive API in the project from C.1).

**E. Let the dissertations address send mail (skip if you are happy for mail to come from a.haidermota@)**

1. In **a.haidermota@'s Gmail**: gear > **See all settings > Accounts and Import > Send mail as > Add another email address**. Name *Dissertations Office*, address `dissertations.marol@jameasaifiyah.edu`. Keep **Treat as an alias** ticked. Next.
2. Gmail sends a confirmation to the dissertations mailbox. Open it there once and click the link (or enter the code). The address is now verified. If Gmail will not let you add it, ask the Workspace administrator to allow it. That is the only step that can need them.
3. Check it without sending anything: in the spreadsheet choose **Maqala portal > Check sender address**. It shows the address the script sends as, the addresses Gmail lets that account send as, and says **OK** if the dissertations address is among them or **FIX** with the exact click path if it is not. (The first time, Google may ask you to Allow; do.)
4. Open the web app later (step F) and go to **Settings > Send emails as**; type `dissertations.marol@jameasaifiyah.edu`, **Save settings**, then **Send me a test email**. The message at the bottom says *sent from dissertations.marol@…*. Open the test email and check the sender line reads *Dissertations Office*.
5. If the test says Gmail **refused** the address, the mail still went out from a.haidermota@ with Reply-To set. The message gives Google's reason and lists the send-as addresses Gmail does allow for that account (also saved in the `log` tab). The usual causes are that the address is not verified yet (step 2), or that the script lacks the wider mail permission Gmail needs to read the Send mail as list and to send from an alias. The supplied `appsscript.json` already contains `https://mail.google.com/` for this. If **Check sender address** says *Specified permissions are not sufficient*, your live manifest is the older one: paste the new `appsscript.json`, save, run **Check sender address** from the editor (Run > `checkSenderAddress`) and press **Allow** (the permission screen now also mentions Gmail), then **Deploy > Manage deployments > pencil > New version**.

**If the emails still come from a.haidermota@.** Press **Settings > Send me a test email** and read the message that appears:

| The message says | What it means and what to do |
|---|---|
| *…your Google script is an older version…* (and the *Send emails as* box shows a red note) | The code running on Google is the old one. Paste the new `Code.gs` and `appsscript.json` into Apps Script, run **Test Drive access** once and press **Allow** (it asks for the new Gmail permission), then **Deploy > Manage deployments > pencil > Version: New version > Deploy**. Saving the code alone does not change the live web app. |
| *…“Send emails as” is empty or not saved yet…* | Type `dissertations.marol@jameasaifiyah.edu` in **Settings > Send emails as** and press **Save settings**, then test again. Gmail's own *Make default* option does not matter here; the portal only uses this box. |
| *…Gmail refused “dissertations…” as the sender (reason)…* | The address is not a verified *Send mail as* address of a.haidermota@ (part E, steps 1 and 2), or Google wants the wider mail permission (part E, step 4). The mail still went out, from a.haidermota@ with Reply-To set. |
| *…sent from dissertations.marol@…* | It worked. Open the test email and look at the sender line. Copies of what the portal sends always sit in a.haidermota@'s *Sent* folder, because the mail passes through that account. That is normal and does not mean the sender is wrong. |

**F. Deploy**

1. **Deploy > New deployment > gear > Web app.** *Execute as*: **Me (a.haidermota@jameasaifiyah.edu)**. *Who has access*: **Anyone**. Deploy and copy the `/exec` address.
2. Open that address in a private window. You should see `{"ok":true,"service":"maqala-portal",...}`. If you do not, the deployment or the access setting is wrong.
3. Whenever you change the script or its permissions later: **Deploy > Manage deployments > pencil > Version: New version > Deploy**. The address then stays the same.

**G. The website**

1. Edit `site/config.js`: `API_URL` = the new `/exec` address, `GOOGLE_CLIENT_ID` = the new Client ID. Upload it to your GitHub repository (replace the old file). Wait a minute, then reload the site with Ctrl+Shift+R.
2. Sign in as an administrator. Check **Files & checks**, the **Years** page, and send yourself the test email from **Settings**.

**H. Close down the old set-up**

1. In the *old* Apps Script (old owner account): **Deploy > Manage deployments > Archive**. Rename the old spreadsheet *OLD, do not use*.
2. When everything works for a few days, delete the old Client ID in the old project's *Credentials* page. Nothing else needs revoking: there is no client secret to rotate.

**If something fails:** "Can't reach the server" on the website means `API_URL` is the old address or the access is not *Anyone*; "unknown error" in the editor almost always means two Google accounts are signed in; a Drive 403 means step D.3 or C.2.

## Moving or restarting

Everything lives in the spreadsheet. To move the portal to another account, follow *Starting again under a new owner* above.
