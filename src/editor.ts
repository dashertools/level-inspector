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
    k4: 'Level String (Compressed)',
    k5: 'Creator Name',
    k8: 'Official Song ID',
    k11: 'Downloads',
    k13: 'Is Editable',
    k14: 'Is Verified',
    k16: 'Version',
    k18: 'Attempts',
    k22: 'Likes',
    k23: 'Length',
    k36: 'Jumps',
    k45: 'Custom Song ID',
    k46: 'Revision',
    k50: 'Binary Version',
    k84: 'Folder',
};

const fileInput = document.getElementById("fileInput") as HTMLInputElement;

fileInput.addEventListener("change", async (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];

    if (!file) return;

    try {
        const fileContent = await file.text();
        const xmlContent = await decode(fileContent);
        const properties = parseGDLevelProperties(xmlContent);
        renderPropertyBoxes(properties, 'properties-container');
    } catch (error) {
        console.error("Falied to decode .gdlvl file:", error);
    }
});

async function decode(encodedData: string): Promise<string> {
    // 1. URL-safe Base64 -> Standard Base64
    const standardBase64 = encodedData
        .trim()
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    // 2. Base64 -> Binary Buffer
    const binaryString = atob(standardBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }

    // 3. GZIP Decompress
    const stream = new Blob([bytes])
        .stream()
        .pipeThrough(new DecompressionStream('gzip'));

    // 4. Turn into text
    return await new Response(stream).text();
}

function parseGDLevelProperties(xmlString: string): LevelProperty[] {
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
                label: GD_KEY_LABELS[key] ? `${GD_KEY_LABELS[key]} (${key})` : key,
                value,
                type: tag,
            });

            i++; // Skip the value element on the next iteration
        }
    }

    return properties;
}

function renderPropertyBoxes(properties: LevelProperty[], containerId: string): void {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = ''; // Clear previous boxes

    for (const prop of properties) {
        const box = document.createElement('div');
        box.className = 'property-box';

        const title = document.createElement('label');
        title.className = 'property-title';
        title.textContent = prop.label;
        title.htmlFor = `input-${prop.key}`;

        // Use a <textarea> for massive strings like k4, and <input> for normal values
        const isLongText = prop.value.length > 100 || prop.key === 'k4';
        const input = document.createElement(isLongText ? 'textarea' : 'input');
        input.id = `input-${prop.key}`;
        input.className = 'property-input';
        input.value = prop.value;
        input.dataset.gdKey = prop.key; // Store key for easy re-saving later

        if (isLongText && input instanceof HTMLTextAreaElement) {
            input.rows = 3;
        }

        box.appendChild(title);
        box.appendChild(input);
        container.appendChild(box);
    }
}
