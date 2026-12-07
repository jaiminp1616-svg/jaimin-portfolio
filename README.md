# Patel Jaimin — Portfolio Website

Personal portfolio website showcasing my projects, achievements, and coding profiles.

## 📁 Project Structure

- `index.html` — Home and introduction page
- `projects.html` — Projects page
- `achievements.html` — Achievements page
- `coding-profiles.html` — Combined LeetCode and Codeforces dashboard
- `assets/style.css` — Shared styling
- `assets/site.js` — Loader, mobile menu, and visitor counter
- `assets/coding-profiles.js` — Public LeetCode and Codeforces profile statistics, chart, and activity grid
- `profile.jpg` — Professional photo (place it in the same folder as `index.html`)

## 🚀 Preview Locally

1. Keep all files and folders together.
2. Open `index.html` in your browser.
3. Open `coding-profiles.html` to view the coding dashboard.

The coding dashboard requests public profile data when the page loads. API availability and browser CORS rules can affect whether statistics appear.

## 💻 Coding Profiles

- **LeetCode:** [PATELJAIMIN1616](https://leetcode.com/u/PATELJAIMIN1616/)
- **Codeforces:** [pateljaimin1616](https://codeforces.com/profile/pateljaimin1616)

### Data Sources and Limitations

- **LeetCode:** Uses a community-maintained public statistics endpoint, not an official LeetCode API. Contest rating is not supplied by that endpoint.
- **Codeforces:** Uses the official public API. The solved count is computed from the latest 10,000 submissions returned by the API and is not guaranteed to represent the lifetime total.

## 📊 Visitor Counter Setup

The visitor counter appears on the right side on desktop and at the bottom-right on mobile.

To protect privacy and avoid displaying a fake number, it displays `SETUP` until configured.

### Configuration Steps

1. Create a counter using a provider such as [CounterAPI](https://counterapi.dev/).

2. In `assets/site.js`, replace:

   ```javascript
   namespace = 'jaimin-portfolio-CHANGE-ME'
   ```

   with your unique namespace from the provider.

3. Confirm the provider's current endpoint and response format. Adjust the fetch URL if required.

4. Deploy the website and test the counter.

The counter increments when each page loads. For production, use a provider account or API key if available and protect the counter against abuse.

## 🌐 Publish with GitHub Pages

1. Create a GitHub repository named `jaiminp1616-svg.github.io`.
2. Upload the **contents of this folder**, not the outer folder, to the repository root.
3. Open **Settings → Pages** in your GitHub repository.
4. Under **Build and deployment**, select:
   - Source: Deploy from a branch
   - Branch: `main`
   - Folder: `/ (root)`
5. Save and wait for deployment.

Your website should appear at:

[**https://jaiminp1616-svg.github.io/**](https://jaiminp1616-svg.github.io/)


