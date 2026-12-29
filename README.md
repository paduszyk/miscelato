# Miscelato

Miscelato is a bilingual cocktail catalogue with 59 illustrated recipes in
Polish and English. Search by ingredient, combine spirit and flavor filters,
or take a twelve-question quiz to pick a drink. The bar guide covers spirits,
liqueurs, garnishes, tools and glassware.

I built Miscelato as a portfolio project in **HTML, CSS and vanilla JavaScript**.
It explores responsive layouts, keyboard navigation and how to keep your
place when switching languages. The app runs in the browser without a
framework, build step or runtime dependencies.

[GitHub Pages](https://paduszyk.github.io/miscelato/) · [Technical guide](docs/README.md)

The [GitHub Pages workflow](.github/workflows/deploy.yml) deploys `public/`
when changes reach `main`. In repository settings, set Pages' build and
deployment source to **GitHub Actions**. To try the app locally, run
`npm start` with Node.js 24.2 or later in the 24.x series and open
[the local catalogue](http://127.0.0.1:8000/miscelato/).
