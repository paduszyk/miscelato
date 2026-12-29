import assert from "node:assert/strict";
import test from "node:test";
import polish from "../public/data/guides.pl.json" with { type: "json" };
import english from "../public/data/guides.en.json" with { type: "json" };

const sections = [
  {
    pl: "Dekoracje",
    en: "Garnishes",
    images: [
      "green-grapes",
      "lemon-twist",
      "orange-peel",
      "dark-grapes",
      "orange-wedge",
      "lemon-wheel",
    ],
  },
  { pl: "Alkohole bazowe", en: "Base spirits", image: "spirits" },
  { pl: "Likiery i wina", en: "Liqueurs and wines", image: "liqueurs" },
  {
    pl: "Akcesoria barmańskie",
    en: "Bar tools",
    images: ["jigger", "shaker", "hawthorne", "fine-strainer", "muddler", "bar-spoon"],
  },
  { pl: "Szkło i lód", en: "Glassware and ice", images: ["rocks", "highball", "coupe", "wine"] },
];

for (const [language, guides] of [
  ["pl", polish],
  ["en", english],
]) {
  test(`bar guides contain five sections and 24 named entries with text (${language})`, () => {
    assert.deepEqual(
      Object.keys(guides),
      sections.map(section => section[language]),
    );
    let count = 0;
    for (const section of sections) {
      const title = section[language];
      const entries = Object.entries(guides[title].entries);
      assert.equal(entries.length, section.images?.length ?? 4, title);
      for (const [name, entry] of entries) {
        assert.ok(name.trim(), title);
        assert.equal(typeof entry.text, "string", name);
        assert.ok(entry.text.trim(), name);
      }
      count += entries.length;
    }
    assert.equal(count, 24);
  });

  test(`guide artwork is referenced at the correct section or entry (${language})`, () => {
    for (const section of sections) {
      const title = section[language];
      const guide = guides[title];
      assert.equal(guide.image, section.image, title);
      for (const [index, entry] of Object.values(guide.entries).entries()) {
        assert.equal(entry.image, section.images?.[index], `${title} entry ${index + 1}`);
      }
    }
  });
}
