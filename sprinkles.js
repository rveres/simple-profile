const gistUrl = "https://gist.githubusercontent.com/rveres/8aa38e4bac3066f38e057856a7ebdc73/raw/sprinkles.txt";

const partOfSpeechAbbreviations = new Map([
    ["noun", "n."],
    ["proper noun", "prop. n."],
    ["verb", "v."],
    ["adjective", "adj."],
    ["adverb", "adv."],
    ["pronoun", "pron."],
    ["preposition", "prep."],
    ["conjunction", "conj."],
    ["interjection", "interj."],
    ["exclamation", "exclam."],
    ["determiner", "det."],
    ["article", "art."],
    ["numeral", "num."]
]);

function renderWord({ word, definitions }) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = "https://en.wiktionary.org/wiki/" + encodeURIComponent(word) + "#English";
    link.textContent = word;
    const senses = document.createElement("ul");

    for (const { partOfSpeech, definition } of definitions) {
        const sense = document.createElement("li");
        const label = document.createElement("em");
        label.textContent = partOfSpeechAbbreviations.get(partOfSpeech.trim().toLowerCase()) || partOfSpeech;
        sense.append(label, " " + definition);
        senses.append(sense);
    }

    item.append(link, senses);
    return item;
}

async function loadSprinkles() {
    const status = document.getElementById("status");
    try {
        const url = gistUrl + "?t=" + Date.now();
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error("Gist unavailable");
        const content = await response.text();
        // The new Gist can contain a starter line before its first vocabulary entry.
        const entries = content.split(/^## /m).slice(1).map(block => {
            const [word, ...lines] = block.trim().split(/\r?\n/);
            const definitions = lines.map(line => {
                const match = /^- \*([^*]+)\* (.+)$/.exec(line);
                if (!match) throw new Error("Invalid definition");
                return { partOfSpeech: match[1], definition: match[2] };
            });
            return { word, definitions };
        });
        document.getElementById("sprinkles").replaceChildren(...entries.map(renderWord));
        status.textContent = entries.length ? "" : "No sprinkles yet.";
        status.hidden = entries.length > 0;
    } catch {
        status.textContent = "Couldn’t load the sprinkles. Please try again later.";
    }
}

loadSprinkles();
