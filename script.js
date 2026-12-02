const STORAGE_KEY = 'cadastro';
const form = document.getElementById('cadastro');
const cepInput = document.getElementById('cep');
const cepStatus = document.getElementById('cep-status');
const msg = document.getElementById('msg');

// ---- Web Storage ----
function salvar() {
  const dados = Object.fromEntries(new FormData(form).entries());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
}

function restaurar() {
  let dados;
  try {
    dados = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return;
  }
  if (!dados) return;
  for (const [nome, valor] of Object.entries(dados)) {
    if (form.elements[nome]) form.elements[nome].value = valor;
  }
}

// ---- ViaCEP ----
function formatarCep(valor) {
  const d = valor.replace(/\D/g, '').slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

function statusCep(texto, erro = false) {
  cepStatus.textContent = texto;
  cepStatus.classList.toggle('erro', erro);
  cepInput.classList.toggle('erro', erro);
}

function preencherEndereco(d) {
  form.elements.logradouro.value = d.logradouro || '';
  form.elements.bairro.value = d.bairro || '';
  form.elements.cidade.value = d.localidade || '';
  form.elements.uf.value = d.uf || '';
  if (d.complemento && !form.elements.complemento.value) {
    form.elements.complemento.value = d.complemento;
  }
}

async function buscarCep(cep) {
  statusCep('Buscando...');
  try {
    const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (!resp.ok) throw new Error('Falha na requisição');
    const dados = await resp.json();
    if (dados.erro) {
      statusCep('CEP não encontrado.', true);
      return;
    }
    preencherEndereco(dados);
    statusCep('Endereço preenchido.');
    salvar();
    form.elements.numero.focus();
  } catch {
    statusCep('Não foi possível consultar o CEP. Tente novamente.', true);
  }
}

cepInput.addEventListener('input', () => {
  cepInput.value = formatarCep(cepInput.value);
  const cep = cepInput.value.replace(/\D/g, '');
  if (cep.length === 8) buscarCep(cep);
  else statusCep('');
});

// ---- Eventos do formulário ----
form.addEventListener('input', salvar);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  salvar();
  msg.textContent = 'Dados salvos com sucesso!';
});

document.getElementById('limpar').addEventListener('click', () => {
  form.reset();
  localStorage.removeItem(STORAGE_KEY);
  statusCep('');
  msg.textContent = '';
});

// ---- Inicialização ----
restaurar();
