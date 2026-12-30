import { parseShoppingJSON, serializeShoppingJSON } from "./shopping-files.js";
import { createList, createParty } from "./shopping-state.js";

function openRecord(browser, key, format, create) {
  let current;
  let status = "empty";
  let saved;
  try {
    saved = browser.localStorage.getItem(key);
  } catch {
    status = "unavailable";
  }
  if (typeof saved === "string") {
    try {
      const record = parseShoppingJSON(saved);
      if (record.format !== format) throw new TypeError("Unexpected stored record");
      current = record;
      status = "saved";
    } catch {
      status = "invalid";
    }
  }
  current ??= create();

  return {
    get status() {
      return status;
    },
    read() {
      return structuredClone(current);
    },
    save(record) {
      if (record?.format !== format) throw new TypeError("Wrong shopping record type");
      const text = serializeShoppingJSON(record);
      current = structuredClone(record);
      // Protect unreadable data until an explicit reset.
      if (status === "invalid" || status === "unavailable") return false;
      try {
        browser.localStorage.setItem(key, text);
        status = "saved";
        return true;
      } catch {
        status = "unsaved";
        return false;
      }
    },
    clear() {
      try {
        browser.localStorage.removeItem(key);
      } catch {
        return false;
      }
      current = create();
      status = "empty";
      return true;
    },
  };
}

export function openShoppingStorage(browser = globalThis) {
  return {
    list: openRecord(browser, "miscelato.shopping.list", "miscelato-shopping-list", createList),
    party: openRecord(browser, "miscelato.shopping.party", "miscelato-party", createParty),
  };
}
