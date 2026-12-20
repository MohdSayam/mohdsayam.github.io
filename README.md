# Mohd Sayam’s portfolio

[View the portfolio](https://mohdsayam.github.io/) · [Read the résumé](https://mohdsayam.github.io/resume.html) · [Download the PDF](https://mohdsayam.github.io/Mohd-Sayam-Resume.pdf)

Open [index.html](index.html) directly or serve this directory with
`python3 -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000.
No package installation or build step is required. Relative URLs support both a GitHub Pages user site and a project site.

## Updating the site

- Edit the portfolio in `index.html` and the printable résumé in `resume.html`. Keep dates, availability, CGPA, project descriptions and public contacts consistent.
- After changing the résumé, print it in Chromium to `Mohd-Sayam-Resume.pdf` using A4, default margins, no headers or footers and 100% scale. Check it remains one page.
- Store preview images under `assets/projects/` as 1440 × 886 WebP files. Each gallery button selects a file through its `data-shot` value. Dashboard examples were rendered locally using fictional data. The two landing pages and PetStuff catalog were captured from the public demos.
- Replace `assets/images/sayam.jpg` with another JPEG using the same filename and capitalization. Check the circular crop on mobile and desktop. The entire source image is public.
- DM Sans is self-hosted under the license in `assets/fonts/OFL.txt`.

## Publishing changes

GitHub Pages publishes the root of the `main` branch. From the portfolio directory, save your edits and run these commands for photo and résumé updates.

```sh
git add assets/images/sayam.jpg resume.html Mohd-Sayam-Resume.pdf
git diff --cached --stat
git commit -m "Update portfolio photo and résumé"
git push
```

Check the [deployment status](https://github.com/MohdSayam/mohdsayam.github.io/actions) and reload the live page after deployment.
