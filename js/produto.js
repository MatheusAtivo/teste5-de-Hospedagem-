const formCompra = document.getElementById('formCompra');

// pega o contador salvo ou começa do 1
var conta = parseInt(localStorage.getItem("contador")) || 1;
var coisas1 = JSON.parse(localStorage.getItem("coisas1")) || [];
if (formCompra) {
    const numeros = document.getElementById('div1');
    const numeros2 = document.getElementById('div2');

    formCompra.addEventListener('submit', async function (e) {
        e.preventDefault();

        const nome = document.getElementById('nomeUsuario').value;
        const resultadoDiv = document.getElementById('resultadoCompra');

        // mostra pro usuário (preparação da UI)
        resultadoDiv.innerHTML = "";
        numeros.innerHTML = `Muito Obrigado(a) ${nome}`;
        div1.style.display = "block";
        div1.style.backgroundColor = "white";
        div2.style.display = "block";
        div2.style.backgroundColor = 'white';

        // PRIMEIRO: tenta escrever no Firebase através da função exposta pelo módulo.
        // Se disponível, usamos o código retornado pelo Firebase (gera o próximo sequencial atômico).
        let codigo = null;
        let wroteToFirebase = false;
        try {
            if (window.addCodigo && typeof window.addCodigo === 'function') {
                // envie somente os dados relevantes; deixe o Firebase gerar o código sequencial
                const payload = { nome, etapa: 1, createdAt: Date.now() };
                const generated = await window.addCodigo(payload);
                // addCodigo retorna a string do código gerado (ex: "0001")
                if (generated) {
                    codigo = String(generated).padStart(4, '0');
                    wroteToFirebase = true;
                }
            }
        } catch (err) {
            console.warn('Falha ao gravar no Firebase, usaremos fallback local:', err);
            wroteToFirebase = false;
        }

        if (wroteToFirebase) {
            // usa o código gerado pelo Firebase para mostrar ao usuário e atualizar localStorage
            numeros2.innerHTML = `<strong>O seu código é: ${codigo}</strong>`;
            try {
                // atualiza lista de codigos local para UI/backup
                var codigos = JSON.parse(localStorage.getItem("codigos")) || [];
                codigos.push({ codigo, nome });
                localStorage.setItem("codigos", JSON.stringify(codigos));
            } catch (e) { console.warn('Falha ao atualizar localStorage codigos:', e); }

            try {
                // atualiza coisas1 local (objeto mapeado por código)
                let stored = JSON.parse(localStorage.getItem("coisas1")) || {};
                if (Array.isArray(stored)) {
                    // converte array para objeto mantendo compatibilidade mínima
                    const obj = {};
                    stored.forEach((v, i) => { obj[String(i + 1).padStart(4, '0')] = v; });
                    stored = obj;
                }
                stored[codigo] = 1;
                localStorage.setItem("coisas1", JSON.stringify(stored));
            } catch (e) { console.warn('Falha ao atualizar localStorage coisas1:', e); }

            // sincroniza contador local para evitar gerar o mesmo número localmente quando offline
            try {
                const nextNum = parseInt(codigo, 10) + 1;
                if (!isNaN(nextNum)) localStorage.setItem('contador', String(nextNum));
            } catch (e) {}
        } else {
            // Fallback quando Firebase não disponível: gera código localmente e salva em localStorage
            var contaLocal = parseInt(localStorage.getItem("contador")) || 1;
            codigo = contaLocal.toString().padStart(4, '0');
            contaLocal++;
            numeros2.innerHTML = `<strong>O seu código é: ${codigo}</strong>`;

            var codigos = JSON.parse(localStorage.getItem("codigos")) || [];
            codigos.push({ codigo, nome });
            localStorage.setItem("codigos", JSON.stringify(codigos));

            // atualiza coisas1 local como array ou objeto
            let stored = JSON.parse(localStorage.getItem("coisas1"));
            if (!stored) stored = [];
            if (Array.isArray(stored)) {
                stored.push(1);
            } else if (typeof stored === 'object') {
                stored[codigo] = 1;
            }
            localStorage.setItem("coisas1", JSON.stringify(stored));

            localStorage.setItem("contador", contaLocal);
        }

        console.log("Códigos salvos:", codigo);
        console.log(window.coisas1 || JSON.parse(localStorage.getItem('coisas1')));
    });
}

const resetBtn = document.getElementById('resetar');