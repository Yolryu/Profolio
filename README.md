# Mechanical Engineering Portfolio

A standalone responsive portfolio built with HTML, CSS, and vanilla JavaScript. No build tools, dependencies, or paid hosting needed.

## Preview
Open `index.html` in a browser. The project filters and expandable case studies work offline.

## Personalize before publishing
- Open `index.html` in a text editor. Near the end, find `const profile` and fill in the public name, professional email, LinkedIn URL and GitHub URL as desired. These are intentionally blank.
- Put your approved resume PDF next to `index.html` as `resume.pdf`, and set `resume:'resume.pdf'` in `profile`.
- Review the project descriptions for accuracy. All four illustrations are conceptual and explicitly not actual CAD drawings or photos. Replace them with approved images if desired. Do not post restricted team materials, internal technical data or personal information without permission.
- To add project photos, replace the SVG in a project `.art` container with an image such as `<img src="images/odradek.jpg" alt="Odradek assembly CAD render" style="width:100%;height:100%;object-fit:cover">`, then update the label and illustration note.
- Add additional projects by duplicating a project article and updating its text and `data-categories` values (`design`, `manufacturing`, `analysis`).

## Publish with GitHub Pages
1. Use this existing repository, `Yolryu/Profolio`. GitHub Pages on GitHub Free requires a public repository; review the contents before changing visibility.
2. The website files are already in the repository root on `main`. Add an approved résumé and photos if desired.
3. In repository Settings > Pages, choose Deploy from a branch, select `main` and `/ (root)`, and save.
4. Check the Pages settings for the published URL. It should be `https://yolryu.github.io/Profolio/` if deployed from this project repository.

Official documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Privacy
A public GitHub repository and Pages website can be accessed by anyone. Review personal information, resume contents, images and permissions before committing. Never store credentials or private project documentation in this repo.