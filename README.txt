PATEL JAIMIN — PORTFOLIO WEBSITE

FILES
- index.html          Home / introduction page
- projects.html       Separate projects page
- achievements.html  Separate achievements page
- coding-profiles.html Combined LeetCode and Codeforces dashboard
- assets/style.css    Shared styling
- assets/site.js      Loader, mobile menu and visitor counter
- assets/coding-profiles.js Public LeetCode/Codeforces profile statistics, chart and activity grid
- profile.jpg         Add your professional photo here (same folder as index.html)

PREVIEW
Open index.html in your browser. Keep all files and folders together.
Open coding-profiles.html to view the coding dashboard. It requests public profile data when the page loads; API availability and browser CORS rules can affect whether stats appear.

CODING PROFILES
- LeetCode handle: PATELJAIMIN1616
- Codeforces handle: pateljaimin1616
- LeetCode uses a community-maintained public stats endpoint (not an official LeetCode API). Contest rating is not supplied by that endpoint.
- Codeforces statistics use the official public API. The solved count is computed from the latest 10,000 submissions returned by the API, not guaranteed lifetime total.

VISITOR COUNTER SETUP
The visitor counter is displayed on the right side on desktop (bottom-right on mobile).
For privacy and to avoid showing a fake number, it displays SETUP until configured.
1. Create a counter using a provider such as https://counterapi.dev/
2. In assets/site.js, replace:
   namespace = 'jaimin-portfolio-CHANGE-ME'
   with your unique namespace from the provider.
3. Confirm the provider's current endpoint/response format and adjust the fetch URL if needed.
4. Deploy the site. The counter increments when each page loads. For production, use a provider account/key if available and protect it against abuse.

PUBLISH WITH GITHUB PAGES
1. Create a GitHub repository named jaiminp1616-svg.github.io
2. Upload the CONTENTS of this folder (not the outer folder) to the repository root.
3. In GitHub repository Settings > Pages, choose Deploy from a branch, select main and /(root).
4. Wait for deployment. Your site should appear at https://jaiminp1616-svg.github.io/

BEFORE SHARING
- Add your photo as profile.jpg.
- Verify achievement numbers and update the starred figures.
- Add completed projects and real project outcomes only.
- Set up the visitor counter and test it after deployment.
