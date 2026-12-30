import { clearProgress, renderChecklist } from "./checklist.js";
import { createShoppingFile, readShoppingFile } from "./shopping-files.js";
import { mergeShoppingFiles } from "./shopping-merge.js";
import { setGuests } from "./shopping-state.js";

const labels = {
  en: {
    clear: "Clear list",
    clearParty: "Clear party",
    reset: "Remove all orders and checkmarks?",
    failed: "Could not clear browser storage.",
    personal: "My drinks",
    party: "Party",
    name: "Your name",
    event: "Party name",
    add: "Import guest files",
    own: "Add my drinks",
    guests: "Guests",
    save: "Export JSON",
    open: "Load JSON",
    replace: "Replace",
    keep: "Keep current",
    copy: "Add separately",
    cancel: "Cancel",
    current: "Current",
    incoming: "Incoming",
    duplicate: "Duplicates skipped",
    error: "Could not import. Check the file type and contents.",
    guest: "Guest",
    confirm: "Replace the current list?",
    changed: "Updated order",
    loaded: "Loaded",
    remove: "Remove guest?",
  },
  pl: {
    clear: "Wyczyść listę",
    clearParty: "Usuń imprezę",
    reset: "Usunąć wszystkie zamówienia i zaznaczenia?",
    failed: "Nie udało się usunąć danych z przeglądarki.",
    personal: "Moje drinki",
    party: "Impreza",
    name: "Twoje imię",
    event: "Nazwa imprezy",
    add: "Importuj pliki gości",
    own: "Dodaj moje drinki",
    guests: "Goście",
    save: "Eksportuj JSON",
    open: "Wczytaj JSON",
    replace: "Zastąp",
    keep: "Zachowaj obecną",
    copy: "Dodaj osobno",
    cancel: "Anuluj",
    current: "Obecna",
    incoming: "Wczytywana",
    duplicate: "Pominięte duplikaty",
    error: "Nie udało się zaimportować. Sprawdź typ i zawartość pliku.",
    guest: "Gość",
    confirm: "Zastąpić obecną listę?",
    changed: "Zmieniona lista",
    loaded: "Wczytano",
    remove: "Usunąć gościa?",
  },
  it: {
    clear: "Svuota lista",
    clearParty: "Cancella festa",
    reset: "Eliminare tutti gli ordini e le spunte?",
    failed: "Impossibile cancellare i dati nel browser.",
    personal: "I miei drink",
    party: "Festa",
    name: "Il tuo nome",
    event: "Nome della festa",
    add: "Importa file degli ospiti",
    own: "Aggiungi i miei drink",
    guests: "Ospiti",
    save: "Esporta JSON",
    open: "Carica JSON",
    replace: "Sostituisci",
    keep: "Mantieni attuale",
    copy: "Aggiungi a parte",
    cancel: "Annulla",
    current: "Attuale",
    incoming: "In arrivo",
    duplicate: "Duplicati ignorati",
    error: "Importazione non riuscita. Controlla tipo e contenuto del file.",
    guest: "Ospite",
    confirm: "Sostituire la lista attuale?",
    changed: "Ordine modificato",
    loaded: "Caricato",
    remove: "Rimuovere l’ospite?",
  },
};

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function ask(title, details, actions) {
  const dialog = document.createElement("dialog");
  dialog.className = "planner-question";
  dialog.setAttribute("aria-label", title);
  dialog.append(element("h2", title), element("p", details));
  for (const [key, label] of Object.entries(actions)) {
    const button = element("button", label);
    button.onclick = () => dialog.close(key);
    dialog.append(button);
  }
  document.body.append(dialog);
  return new Promise(resolve => {
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue || "cancel");
    };
    dialog.showModal();
  });
}

export function configurePlanner(panel, storage, names, language, text, refresh) {
  const t = labels[language];
  const get = id => panel.querySelector("#" + id);
  const personal = get("personal-mode"),
    party = get("party-mode"),
    input = get("planner-name"),
    files = get("planner-files");
  const roster = get("guests"),
    own = get("add-own"),
    status = get("planner-status");
  let active = storage.list;
  const clear = get("clear-orders");
  personal.textContent = t.personal;
  party.textContent = t.party;
  get("add-files").textContent = t.add;
  own.textContent = t.own;
  get("save-json").textContent = t.save;
  get("open-json").textContent = t.open;
  personal.onclick = () => show(false);
  party.onclick = () => show(true);

  function describe(guest) {
    return (
      (guest.name || t.guest) +
      " · " +
      guest.drinks.map(d => names.get(d.recipeId) + " × " + d.servings).join(", ")
    );
  }
  function notice(message = "") {
    status.textContent = [message, ["empty", "saved"].includes(active.status) ? "" : text.warning]
      .join(" ")
      .trim();
  }
  function show(isParty, message) {
    clear.textContent = isParty ? t.clearParty : t.clear;
    active = isParty ? storage.party : storage.list;
    personal.setAttribute("aria-pressed", String(!isParty));
    party.setAttribute("aria-pressed", String(isParty));
    get("personal-orders").hidden = isParty;
    get("party-orders").hidden = !isParty;
    get("planner-label").firstElementChild.textContent = isParty ? t.event : t.name;
    const record = active.read();
    input.value = record.name;
    notice(message);
    if (!isParty) {
      refresh();
      return;
    }
    renderChecklist(get("party-orders").querySelector("details"), record, language, text.warning);
    own.disabled = !storage.list.read().drinks.length;
    roster.replaceChildren();
    let total = 0;
    for (const guest of record.guests) {
      for (const drink of guest.drinks) total += drink.servings;
      const row = element("div", describe(guest));
      const remove = element("button", text.remove);
      remove.setAttribute("aria-label", text.remove + " · " + (guest.name || t.guest));
      remove.onclick = async () => {
        if (
          (await ask(t.remove, describe(guest), { cancel: t.cancel, remove: text.remove })) !==
          "remove"
        )
          return;
        const latest = active.read();
        active.save(
          setGuests(
            latest,
            latest.guests.filter(g => g.id !== guest.id),
          ),
        );
        show(true);
        party.focus();
      };
      row.append(remove);
      roster.append(row);
    }
    get("party-total").textContent =
      t.guests + " · " + record.guests.length + " / " + text.total + " · " + total;
  }

  clear.onclick = async () => {
    const record = active.read();
    const action = clear.textContent;
    if ((await ask(action, t.reset, { cancel: t.cancel, clear: action })) !== "clear") return;
    if (!active.clear()) {
      notice(t.failed);
      return;
    }
    const removed = clearProgress(record);
    show(active === storage.party, removed ? "" : t.failed);
    input.focus();
  };

  input.onchange = () => {
    active.save({
      ...active.read(),
      name: input.value.trim(),
      updatedAt: new Date().toISOString(),
    });
    notice();
  };
  get("save-json").onclick = () => {
    const link = document.createElement("a");
    const file = createShoppingFile(active.read());
    link.download = file.name;
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };

  function decide({ current, incoming }) {
    return ask(
      t.changed,
      t.current + " — " + describe(current) + "\n" + t.incoming + " — " + describe(incoming),
      { keep: t.keep, replace: t.replace, copy: t.copy, cancel: t.cancel },
    );
  }

  async function load(batch, merge) {
    panel.inert = true;
    panel.oncancel = e => e.preventDefault();
    try {
      const record = active.read();
      if (merge) {
        const result = await mergeShoppingFiles(record, batch, decide);
        if (result.cancelled) return;
        if (result.party !== record) active.save(result.party);
        const skipped = result.changes.filter(c => c.action === "duplicate").length;
        show(true, skipped ? t.duplicate + " · " + skipped : "");
      } else {
        const incoming = await readShoppingFile(batch[0]);
        if (incoming.format !== record.format) throw new TypeError("Wrong file type");
        if (
          (await ask(t.confirm, incoming.name || incoming.id, {
            cancel: t.cancel,
            replace: t.replace,
          })) !== "replace"
        )
          return;
        active.save(incoming);
        show(active === storage.party, t.loaded);
      }
    } catch {
      notice(t.error);
    } finally {
      panel.inert = false;
      panel.oncancel = null;
      (active === storage.party ? party : personal).focus();
    }
  }
  function pick(multiple) {
    files.value = "";
    files.multiple = multiple;
    files.click();
  }
  files.onchange = () => {
    if (files.files.length) load([...files.files], files.multiple);
  };
  get("add-files").onclick = () => pick(true);
  get("open-json").onclick = () => pick(false);
  own.onclick = () => load([createShoppingFile(storage.list.read())], true);
  return { showList: () => show(false), notice };
}
