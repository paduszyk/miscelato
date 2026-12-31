# Miscelato

[Browse the cocktail catalogue](https://paduszyk.github.io/miscelato/)

Miscelato brings together 78 illustrated drink recipes in Polish, English
and Italian. Each recipe includes ingredient quantities and preparation steps.
Use the flags to read the same recipe in another
language without losing your place.

## Find a drink

- **Know the style you want?** Select one or more categories, such as
  **Highballs** or **Frothy sours**.
- **Have an ingredient in mind?** Search for it or combine filters. For
  example, choose **Cola** and **Whiskey** to find Whiskey & Cola.
  Select **Gin** and **Vodka** under alcohol base and **Citrus**
  under flavor to find citrus cocktails made with either spirit.
- **Looking for a recommendation?** The **Quiz** draws 12 of 20 questions at random, suggests a
  cocktail and lets you open its recipe directly.
- **Curious about a bar tool or glass?** The **Bar guide** covers spirits,
  liqueurs, garnishes, bar tools, glassware and ice.

## Bartender view

Open a recipe and choose **Make this drink**. Select 1× to 4× before checking
off each ingredient. Changing servings resets the checklist and timer without
changing your basket. Shaken drinks use the first listed time or a 12-second
default. The timer chimes when shaking ends if audio is available.
The view requests a screen wake lock while visible where supported.
Close it to end preparation and discard progress.

## Plan servings

Select **Help** (?) in the navigation or the **Help Center** (?) icon in the footer to open the [Help Center](public/manual.html) in a new tab.
Search headings and instructions in the selected language or choose a topic from the contents.
Press Enter to open the first match. Switching languages keeps the selected topic.
You can share a topic by copying its address after selecting it.
The open-book icons in the basket and footer lead directly to the shopping list guide.

Use **−** and **+** beside each cocktail to adjust servings directly in the
menu. Each drink allows up to 99 servings per person. Zero removes the drink.
The basket icon shows total servings. Select it to review your order.
Imports above the per-drink limit are
rejected. For older saved counts above 99, the first minus press sets the count to 99.
Selections stay in this browser when local
storage is available.

In the basket, enter your name under **My drinks** and choose **Export JSON**
to share your order. Under **Party**, use **Add my drinks** to include your
own selections and **Import guest files** to merge one or more orders.
Repeat these steps after changes to update an order.

**Export JSON** in Party saves all guest names and orders. Share this file
only with people who should see those details. **Load JSON** replaces the
current list or party after confirmation.

Expand **Shopping list** below your drinks or party roster. Tick ingredients
as you shop. Checkmarks stay in this browser and are separate for each mode.
Increasing a required amount reopens that item. JSON exports contain orders
only. Check recipes separately for garnishes.
Use **Copy list** to share grouped ingredients, quantities and checkmarks
as plain text without guest names. If clipboard access is blocked, copy
the selected text manually.

Choose **Clear list** or **Clear party** to start over with a new ID. After
confirmation this removes the active record and its checkmarks from this
browser. The other mode and any downloaded files stay unchanged.

## Contribute

Missing a favorite cocktail? [Suggest a recipe](CONTRIBUTING.md#suggest-a-cocktail)
in Polish, English or Italian. You can share it in one language without an
illustration or any changes to the code.

The site uses HTML, CSS, vanilla JavaScript and JSON. To preview it locally,
run `npm start` from the repository root with Node.js 24.2 or later in the
24.x series, then open the [local catalogue](http://127.0.0.1:8000/miscelato/).
The preview needs no install or build step.

The [technical guide](docs/README.md) explains how the site works and how
recipes, translations and artwork fit together. The
[pull request guide](CONTRIBUTING.md#submit-a-pull-request) covers development
setup, checks and what to include in a submission.
