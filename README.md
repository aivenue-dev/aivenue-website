<h1 align="center">Aivenue Website</h1>

<p align="center">The home of Aivenue, an open-source AI coding agent for VS Code, JetBrains, and the terminal</p>

<div align="center">

<a href="https://aivenue.dev"><img src="https://img.shields.io/badge/Website-aivenue.dev-A90E38" alt="Website" /></a>
<a href="https://docs.aivenue.dev"><img src="https://img.shields.io/badge/Docs-docs.aivenue.dev-blue" alt="Documentation" /></a>

</div>

<p align="center">
  <img src="media/github-readme.png" alt="Aivenue homepage showing the CLI example against a pixel-art mountain landscape" />
</p>

## About this site

[**aivenue.dev**](https://aivenue.dev) introduces [Aivenue](https://github.com/aivenue-dev/aivenue), a community fork of [Continue](https://github.com/continuedev/continue). Switch between the CLI, IDE, and CI/CD examples to see how the same discount-code change looks in each workflow. The examples run entirely in the browser and never execute commands.

## What's included

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Homepage content, navigation, and links to the setup guides |
| [style.css](style.css) | Typography, responsive layouts, and controls |
| [app.js](app.js) | Workflow examples and the pixel-art landscape drawn with Canvas |
| [assets/](assets/) | Aivenue mark, Geist and Geist Mono fonts, and their [font license](assets/OFL.txt) |

## Getting started

Clone the repository and open the homepage in your browser. No build step or package installation is required.

```bash
git clone https://github.com/aivenue-dev/aivenue-website.git
cd aivenue-website
python -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost:8000](http://localhost:8000). You can also open `index.html` directly.

## Deployment

GitHub Pages publishes the root of the `main` branch to [aivenue.dev](https://aivenue.dev). The [documentation](https://docs.aivenue.dev) is published separately from the [main repository](https://github.com/aivenue-dev/aivenue/tree/main/docs).

## Contributing

For website bugs or suggestions, [open an issue](https://github.com/aivenue-dev/aivenue-website/issues). Before submitting a pull request, check the page on mobile and desktop, try all three examples with the keyboard, and verify any links you changed.

For changes to the agent, extensions, or CLI, see the [Aivenue contribution guide](https://github.com/aivenue-dev/aivenue/blob/main/CONTRIBUTING.md).
