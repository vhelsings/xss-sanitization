const rawInputEl       = document.getElementById('raw-input');
const charCountEl      = document.getElementById('char-count');
const dangerCountEl    = document.getElementById('danger-count');
const escapedCountEl   = document.getElementById('escaped-count');

const outputVulnerable = document.getElementById('output-vulnerable');
const outputSafe       = document.getElementById('output-safe');
const outputEncoded    = document.getElementById('output-encoded');

const clearBtn         = document.getElementById('clear-btn');
const payloadChips     = document.querySelectorAll('.payload-chip[data-payload]');


function sanitizeInput(rawString) {
  const ENTITY_MAP = {
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;'
  };

  let safeString = '';
  let dangerousCharCount = 0;

  for (let i = 0; i < rawString.length; i++) {
    const currentChar = rawString[i];

    if (Object.prototype.hasOwnProperty.call(ENTITY_MAP, currentChar)) {
      safeString += ENTITY_MAP[currentChar];
      dangerousCharCount++;
    } else {
      safeString += currentChar;
    }
  }

  return { safeString, dangerousCharCount };
}


function renderVulnerable(rawString) {
  outputVulnerable.innerHTML = rawString;
  forceScriptExecution(outputVulnerable);
}

function forceScriptExecution(container) {
  const inertScripts = container.querySelectorAll('script');

  inertScripts.forEach((inertScript) => {
    const liveScript = document.createElement('script');

    Array.from(inertScript.attributes).forEach((attr) => {
      liveScript.setAttribute(attr.name, attr.value);
    });

    liveScript.textContent = inertScript.textContent;
    inertScript.replaceWith(liveScript);
  });
}


function renderSafe(rawString) {
  outputSafe.textContent = rawString;

  const { safeString, dangerousCharCount } = sanitizeInput(rawString);
  outputEncoded.textContent = safeString || '—';

  escapedCountEl.textContent = dangerousCharCount;
  return dangerousCharCount;
}


function update() {
  const rawValue = rawInputEl.value;

  charCountEl.textContent = rawValue.length;

  renderVulnerable(rawValue);
  const dangerousCharCount = renderSafe(rawValue);

  dangerCountEl.textContent = dangerousCharCount;
}

rawInputEl.addEventListener('input', update);

payloadChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const decoder = document.createElement('textarea');
    decoder.innerHTML = chip.dataset.payload;
    rawInputEl.value = decoder.value;
    rawInputEl.focus();
    update();
  });
});

clearBtn.addEventListener('click', () => {
  rawInputEl.value = '';
  rawInputEl.focus();
  update();
});

rawInputEl.value = `<img src=x onerror="alert('Box A just ran attacker-controlled code.')">`;
update();
