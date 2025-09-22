const form = document.getElementById('f');
const btn = document.getElementById('go');
const results = document.getElementById('results');
const loading = document.getElementById('loading');
const cuisine = document.getElementById('cuisine');
const locationInput = document.getElementById('location');
const dietary = document.getElementById('dietary');
const maxPrice = document.getElementById('maxPrice');

function showLoading(on) { loading.style.display = on ? 'flex' : 'none'; }

form.onsubmit = async (e) => {
    e.preventDefault();
    btn.disabled = true;
    showLoading(true);
    results.innerHTML = "";

    const body = {
        cuisine: cuisine.value || undefined,
        location: locationInput.value || undefined,
        dietary: dietary.value || undefined,
        maxPrice: maxPrice.value || undefined
    };

    try {
        const r = await fetch("/api/recommend", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(body)
        });
        const data = await r.json();

        results.innerHTML = `
      <div class="grid">
        ${data.suggestions.map((s) => `
          <div class="rec">
            <h3>${s.name}</h3>
            <div class="why">${s.why}</div>
            <div class="row">
              <span class="chip">${s.est_price}</span>
              <span class="chip">${s.address}</span>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="pitch">${data.pitch}</div>
    `;
    } catch (err) {
        results.innerHTML = `<div class="pitch">Error: ${err?.message || err}</div>`;
    } finally {
        btn.disabled = false;
        showLoading(false);
    }
};
