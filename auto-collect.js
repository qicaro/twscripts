function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function clicarEAguardar(botao, coletaNome) {
    console.log(`[${new Date().toLocaleTimeString()}] Clicando em "${coletaNome}"`);

    return new Promise(resolve => {
        const observer = new MutationObserver(() => {
            if (!document.contains(botao)) {
                console.log(`[${new Date().toLocaleTimeString()}] "${coletaNome}" enviada (botão removido do DOM)`);
                observer.disconnect();
                resolve();
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        botao.click();
    });
}

const collects = [
    { name: "Pequena Coleta", multiplicationFactor: 15 },
    { name: "Média Coleta", multiplicationFactor: 6 },
    { name: "Grande Coleta", multiplicationFactor: 3 },
    { name: "Extrema Coleta", multiplicationFactor: 2 }
];

const InputsToFill = {
    spear: true,
    sword: true,
    axe: true,
    archer: true,
    light: false,
    heavy: true,
    knight: false
};

(async () => {

console.log("===== INÍCIO DO SCRIPT DE COLETA =====");

// 🔹 Captura snapshot inicial das tropas
const unitTotals = {};

document.querySelectorAll('a.units-entry-all[data-unit]')
.forEach(link => {
    const unit = link.dataset.unit;
    const quantidade = parseInt(link.textContent.replace(/\D/g, ''), 10) || 0;
    unitTotals[unit] = quantidade;
});

console.log("📦 Tropas iniciais:", unitTotals);

// 🔹 Itera nas coletas
for (const x of collects) {

    console.log(`\n➡️ Processando: ${x.name} (fator ${x.multiplicationFactor})`);

    // Preenche tropas
    document.querySelectorAll('.units-entry-all').forEach(link => {
        const input = link.closest('td')?.querySelector('input');
        if (!input) return;

        const unitName = input.name;
        const totalDisponivel = unitTotals[unitName] ?? 0;

        if (!InputsToFill[unitName]) {
            console.log(`   ⏭️ Ignorado: ${unitName} (total inicial: ${totalDisponivel})`);
            return;
        }

        const quantidade = Math.floor(totalDisponivel / 26 * x.multiplicationFactor);

        input.value = quantidade;

        console.log(
            `   ✔️ ${unitName}: ${quantidade} enviados (total inicial: ${totalDisponivel})`
        );

        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        input.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    });

    console.log("⏳ Aguardando 5 segundos após preencher tropas...");
    await sleep(1000);

    // Busca a coleta pelo título
    const option = Array.from(
        document.querySelectorAll('.scavenge-option.border-frame-gold-red')
    ).find(option =>
        option.querySelector('.title')?.textContent.trim() === x.name
    );

    if (!option) {
        console.log(`   ❌ Opção "${x.name}" não encontrada`);
        continue;
    }

    console.log(`   🔎 Opção "${x.name}" encontrada`);

    const btn = option.querySelector('.free_send_button');

    if (!btn) {
        console.log(`   ❌ Botão não disponível para "${x.name}"`);
        continue;
    }

    await clicarEAguardar(btn, x.name);

    console.log("⏳ Aguardando 5 segundos após envio...");
    await sleep(1000);
}

console.log("\n===== AÇÃO CONCLUÍDA =====");

})();