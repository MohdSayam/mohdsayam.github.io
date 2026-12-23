# Mohd Sayam’s portfolio

[View the portfolio](https://mohdsayam.github.io/) · [Read the résumé](https://mohdsayam.github.io/resume.html) · [Download the PDF](https://mohdsayam.github.io/Mohd-Sayam-Resume.pdf)

Open [index.html](index.html) directly or serve this directory with
`python3 -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000.
No package installation or build step is required. Relative URLs support both a GitHub Pages user site and a project site.

## Updating the site

- Edit the portfolio in `index.html`, `style.css`, and `main.js`, and the printable résumé in `resume.html` and `resume.css`. Keep dates, availability, CGPA, project descriptions, and public contacts consistent.
- After changing the résumé, print it in Chromium to `Mohd-Sayam-Resume.pdf` using A4, default margins, no headers or footers, and 100% scale. Check it remains one page.
- Store preview images under `assets/projects/` as 1440 × 886 WebP files. Each gallery button selects a file through its `data-shot` value. Dashboard examples were rendered locally using fictional data. The two landing pages and PetStuff catalog were captured from the public demos.
- DM Sans is self-hosted under the license in `assets/fonts/OFL.txt`.

## Publishing changes

GitHub Pages publishes the root of the `main` branch. From the portfolio directory, save your edits and run these commands to publish updates.

```sh
git add -A
git diff --cached --stat
git commit -m "Redesign portfolio with single-mode palette and interactive workbench"
git push
```

Check the [deployment status](https://github.com/MohdSayam/mohdsayam.github.io/actions) and reload the live page after deployment.
