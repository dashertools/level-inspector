interface LevelProperty {
    key: string;
    label: string;
    value: string;
    type: string;
}

const GD_KEY_LABELS: Record<string, string> = {
    k1: 'Level ID',
    k2: 'Level Name',
    k3: 'Description (Base64)',
    k4: 'Level String (Gzipped)',
    k5: 'Creator Name',
    k6: 'Creator User ID',
    k7: 'Level Difficulty',
    k8: 'Official Song ID',
    k9: 'Rating',
    k10: 'Rating Sum',
    k11: 'Downloads',
    k12: 'Completions',
    k13: 'Is Editable',
    k14: 'Is Verified',
    k15: 'Is Uploaded',
    k16: 'Version',
    k17: 'Game Version',
    k18: 'Attempts',
    k19: 'Normal Mode Percentage',
    k20: 'Practice Mode Percentage',
    k21: 'Level Type',
    k22: 'Likes (Like Rating)',
    k23: 'Length',
    k24: 'Dislikes (Unused)',
    k25: 'Is Demon',
    k26: 'Stars / Moons',
    k27: 'Feature Score',
    k33: 'Is Auto',
    k34: 'Replay Data (Gzipped)',
    k35: 'Is Hidden (Deleted from Saved)',
    k36: 'Jumps',
    k37: 'Required Coins',
    k38: 'Is Unlocked',
    k39: 'Level Size',
    k40: 'Build Version',
    k41: 'Password',
    k42: 'Original Level ID',
    k43: 'Two-Player Mode',
    k45: 'Custom Song ID',
    k46: 'Revision',
    k47: 'Has Been Modified',
    k48: 'Object Count',
    k50: 'Binary Version',
    k51: 'Capacity 001 (BatchNodes)',
    k52: 'Capacity 002 (BatchNodes)',
    k53: 'Capacity 003 (BatchNodes)',
    k54: 'Capacity 004 (BatchNodes)',
    k60: 'Creator Account ID',
    k61: 'First Coin Acquired',
    k62: 'Second Coin Acquired',
    k63: 'Third Coin Acquired',
    k64: 'Total Coins',
    k65: 'Are Coins Verified',
    k66: 'Requested Stars',
    k67: 'Capacity String',
    k68: 'Triggered Anti-Cheat',
    k69: 'High Object Count',
    k71: 'Mana Orb Percentage',
    k72: 'Has Low Detail Mode (LDM)',
    k73: 'Toggle LDM',
    k74: 'Timely ID (Daily/Weekly)',
    k75: 'Epic Rating',
    k76: 'Demon Type',
    k77: 'Is Gauntlet Level',
    k78: 'Is Alt Game (Spinoff)',
    k79: 'Unlisted',
    k80: 'Seconds Spent Editing',
    k81: 'Seconds Spent Editing (Copies)',
    k82: 'Is Favourited',
    k83: 'Level Order',
    k84: 'Folder',
    k85: 'Best Attempt Clicks',
    k86: 'Best Attempt Time',
    k87: 'Classic Leaderboard Seed',
    k88: 'Level Progress String',
    k89: 'vfDChk (Completion Check)',
    k90: 'Leaderboard Percentage',
    k91: 'Locked Editor Layers',
    k92: 'Unknown (k92)',
    k93: 'Unlimited Objects Enabled',
    k94: 'Unlisted (Friends Only)',
    k95: 'Verification Time (240 TPS Steps)',
    k101: 'Saved Camera Positions',
    k102: 'Preview Lock X',
    k103: 'Preview Lock Y',
    k104: 'Song List',
    k105: 'SFX List',
    k106: 'Song Size (Unused)',
    k107: 'Best Time (ms)',
    k108: 'Best Points',
    k109: 'Local Best Times (ms)',
    k110: 'Local Best Points',
    k111: 'Platformer Leaderboard Seed',
    k112: 'No Shake',
    k115: 'Ticks (Best Time)',
    k116: 'Ticks (Best Points)',
    k117: 'Clicks (Best Time)',
    k118: 'Clicks (Best Points)',
    k119: 'Inputs (Best Time)',
    k120: 'Inputs (Best Points)',
    k121: 'Coins Collected (Best Time)',
    k122: 'Coins Collected (Best Points)',
    k123: 'Time Saved (Legitimate)',
    k124: 'Points Saved (Legitimate)',
    k125: 'Click Between Steps (CBS) Override',
    k156: 'Editor Build Stats',

    // Last Editor State Keys (stored inside the kI dictionary)
    kI1: 'Editor Camera X Position',
    kI2: 'Editor Camera Y Position',
    kI3: 'Editor Camera Zoom',
    kI4: 'Build Tab Page',
    kI5: 'Build Tab',
    kI6: 'Build Tab Pages (Dictionary)',
    kI7: 'Editor Layer',
};

const fileInput = document.getElementById("fileInput") as HTMLInputElement;
const fileInputDisplay = document.getElementById('fileInputDisplay');
const container = document.getElementById('properties-container');
const exportBtn = document.getElementById("exportButton") as HTMLButtonElement | null;
const clearBtn = document.getElementById("clearButton") as HTMLButtonElement | null;

if (fileInput && fileInputDisplay) {
    fileInput.addEventListener("change", () => {
        const file = fileInput.files?.[0];
        fileInputDisplay.textContent = file ? file.name : "No file chosen";
    });
}

fileInput.addEventListener("change", async (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];

    if (!file) return;

    try {
        const fileContent = await file.text();
        const xmlContent = await decodeBase64GZIP(fileContent);
        const properties = parsePropertiesFromXML(xmlContent);
        renderPropertyBoxes(properties);
    } catch (error) {
        console.error("Failed to decode .gdlvl file:", error);
    }
});

// URL-safe Base64 -> Uint8Array
function decodeBase64(encodedData: string): Uint8Array<ArrayBuffer> {
    // 1. URL-safe Base64 -> Standard Base64
    const standardBase64 = encodedData
        .trim()
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    // 2. Base64 -> Uint8Array
    const binaryString = atob(standardBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

// Uint8Array -> URL-safe Base64
function encodeBase64(bytes: Uint8Array<ArrayBuffer>): string {
    // 1. Uint8Array -> Standard Base64 (chunked to prevent call stack overflow)
    let binaryString = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binaryString += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const standardBase64 = btoa(binaryString);

    // 2. Standard Base64 -> URL-safe Base64
    return standardBase64
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}

// URL-safe Base64 -> Plain UTF-8 Text
function decodeBase64toText(encodedData: string): string {
    const bytes = decodeBase64(encodedData);
    return new TextDecoder().decode(bytes);
}

// Plain UTF-8 Text -> URL-safe Base64
function encodeBase64fromText(text: string): string {
    // 1. UTF-8 String -> Uint8Array
    const bytes = new TextEncoder().encode(text);

    // 2. Uint8Array -> URL-safe Base64 (reusing your existing function)
    return encodeBase64(bytes);
}

// URL-safe Base64 + GZIP -> Plain UTF-8 Text
async function decodeBase64GZIP(encodedData: string): Promise<string> {
    // 1. Decode Base64 -> GZIP decompress
    const stream =
        new Blob([decodeBase64(encodedData)]).stream()
        .pipeThrough(new DecompressionStream('gzip'));

    // 2. Turn into text
    return await new Response(stream).text();
}

// Plain UTF-8 Text + GZIP -> URL-safe Base64
async function encodeBase64GZIP(text: string): Promise<string> {

    // 1. Text -> Uint8Array -> GZIP compress
    const stream =
        new Blob([new TextEncoder().encode(text)]).stream()
        .pipeThrough(new CompressionStream('gzip'));

    // 2. Compressed stream -> Uint8Array
    const compressedBuffer = await new Response(stream).arrayBuffer();
    const compressedBytes = new Uint8Array(compressedBuffer);

    // 3. Uint8Array -> URL-safe Base64
    return encodeBase64(compressedBytes);
}

function decodeField(id: string) {
    const field = document.getElementById(id + '.input');

    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement))
        return;

    const button = document.getElementById(id + '.button');

    if (!(button instanceof HTMLButtonElement))
        return;

    button.onmousedown = () => {
        encodeField(id);
    }

    button.textContent = "Encode";

    field.value = decodeBase64toText(field.value);
}

function encodeField(id: string) {
    const field = document.getElementById(id + '.input');

    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement))
        return;

    const button = document.getElementById(id + '.button');

    if (!(button instanceof HTMLButtonElement))
        return;

    button.onmousedown = () => {
        decodeField(id);
    }

    button.textContent = "Decode";

    field.value = encodeBase64fromText(field.value);
}

async function decodeAndDecompressField(id: string) {
    const field = document.getElementById(id + '.input');

    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement))
        return;

    const button = document.getElementById(id + '.button');

    if (!(button instanceof HTMLButtonElement))
        return;

    button.onmousedown = () => {
        encodeAndCompressField(id);
    }

    button.textContent = "Encode";

    field.value = await decodeBase64GZIP(field.value);
}

async function encodeAndCompressField(id: string) {
    const field = document.getElementById(id + '.input');

    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement))
        return;

    const button = document.getElementById(id + '.button');

    if (!(button instanceof HTMLButtonElement))
        return;

    button.onmousedown = () => {
        decodeAndDecompressField(id);
    }

    button.textContent = "Decode";

    field.value = await encodeBase64GZIP(field.value);
}

function parsePropertiesFromXML(xmlString: string): LevelProperty[] {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
    const rootDict = xmlDoc.querySelector('dict');

    if (!rootDict) {
        throw new Error('Invalid GD XML: Root <dict> not found.');
    }

    const properties: LevelProperty[] = [];
    const children = Array.from(rootDict.children);

    for (let i = 0; i < children.length; i++) {
        const el = children[i];

        // Every property starts with a <k> tag followed immediately by its value tag
        if (el.tagName === 'k' && i + 1 < children.length) {
            const key = el.textContent?.trim() || 'unknown';
            const valueEl = children[i + 1];
            const tag = valueEl.tagName;

            let value = '';
            if (tag === 't') {
                value = 'true';
            } else if (tag === 'f') {
                value = 'false';
            } else if (tag === 'dict' || tag === 'array') {
                value = `[Nested ${tag}]`; // e.g., kI1-kI9 editor camera settings
            } else {
                value = valueEl.textContent || '';
            }

            properties.push({
                key,
                label: GD_KEY_LABELS[key] ? `${key}: ${GD_KEY_LABELS[key]}` : key,
                value,
                type: tag,
            });

            i++; // Skip the value element on the next iteration
        }
    }

    return properties;
}

function renderPropertyBoxes(properties: LevelProperty[]): void {
    if (!container) return;

    container.innerHTML = ''; // Clear previous boxes

    for (const prop of properties) {
        const box = document.createElement('div');
        box.className = 'property-box';

        const title = document.createElement('label');
        title.className = 'property-title';
        title.textContent = prop.label;
        title.htmlFor = `${prop.key}.input`;

        // Use a <textarea> for massive strings like k4, and <input> for normal values
        const isLongText = prop.value.length > 100 || prop.key === 'k4' || prop.key === 'k3';
        const input = document.createElement(isLongText ? 'textarea' : 'input');
        input.id = `${prop.key}.input`;
        input.className = 'property-input';
        input.value = prop.value;
        input.dataset.gdKey = prop.key; // Store key for easy re-saving later
        input.dataset.gdType = prop.type; // Store type for easy re-saving later

        if (input instanceof HTMLTextAreaElement) {
            input.style.resize = 'vertical';
            input.rows = 3;
        }

        box.appendChild(title);
        box.appendChild(input);
        if (prop.key === 'k3') {
            const button = document.createElement('button');
            button.id = `${prop.key}.button`;
            button.textContent = "Decode";
            button.onmousedown = () => {
                decodeField(prop.key);
            }
            box.appendChild(button);
        } else
        if (prop.key === 'k4' || prop.key === 'k34') {
            const button = document.createElement('button');
            button.id = `${prop.key}.button`;
            button.textContent = "Decode";
            button.onmousedown = () => {
                void decodeAndDecompressField(prop.key);
            }
            box.appendChild(button);
        }
        container.appendChild(box);
    }

    showButtons();
}

function clearState() {
    if (!container) return;
    if (fileInputDisplay)
        fileInputDisplay.textContent = "No file chosen"
    fileInput.value = ''; // Remove file
    container.innerHTML = ''; // Clear all boxes
    hideButtons();
}

async function exportLevel() {
    const propertyBoxes = document.querySelectorAll<HTMLInputElement>('#properties-container .property-input');

    let xml: string = '<dict>';

    propertyBoxes.forEach((input) => {
        switch (input.getAttribute('data-gd-type')) {
            case 's': // String (e.g., level name, level data)
                xml += `<k>${input.getAttribute('data-gd-key')}</k><s>${input.value}</s>`;
                break;

            case 'i': // Integer (e.g., song ID, revision)
                xml += `<k>${input.getAttribute('data-gd-key')}</k><i>${input.value}</i>`;
                break;

            case 'r': // Real / Float (e.g., audio offset)
                xml += `<k>${input.getAttribute('data-gd-key')}</k><r>${input.value}</r>`;
                break;

            case 'b': // Boolean (checkboxes or 'true'/'false' text)
                const isTrue = input.type === 'checkbox' ? input.checked : input.value.toLowerCase() === 'true';
                xml += `<k>${input.getAttribute('data-gd-key')}</k>${isTrue ? '<t/>' : '<f/>'}`;
                break;
        }
    });

    xml += '</dict>';

    let levelName;
    const nameInput = document.getElementById('k2.input');
    if (nameInput instanceof HTMLInputElement || nameInput instanceof HTMLTextAreaElement) {
        levelName = nameInput.value;
    }
    else {
        levelName = 'level';
    }
    downloadTextFile(await encodeBase64GZIP(xml), levelName + ".gdlvl");
}

function downloadTextFile(content: string, filename: string): void {
    // Create a Blob containing the text
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });

    // Generate a temporary local URL pointing to the Blob
    const url = URL.createObjectURL(blob);

    // Create a hidden link, set the filename, and click it
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();

    // Clean up the DOM and release memory
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function showButtons() {
    if (!exportBtn || !clearBtn) return;
    exportBtn.hidden = false;
    clearBtn.hidden = false;
}

function hideButtons() {
    if (!exportBtn || !clearBtn) return;
    exportBtn.hidden = true;
    clearBtn.hidden = true;
}
