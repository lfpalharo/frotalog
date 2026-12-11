const API = 'https://6b0a0620ad1cde812113904f.mockapi.io/api';
const $ = id => document.getElementById(id);
let veiculos = [], entregas = [];
let ocupado = false, carregado = false;
let graficoFrota, graficoCarga;
const statusFrota = ['Disponível', 'Em Trânsito', 'Manutenção'];
const moeda = valor => Number(valor).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const dataBR = valor => String(valor).slice(0, 10).split('-').reverse().join('/');

function mensagem(texto, erro = false) {
    $('mensagem').textContent = texto;
    $('mensagem').classList.toggle('mensagem-erro', erro);
}

// Tutorial 12: GET, POST, PUT e DELETE usando fetch e JSON.
async function requisicao(recurso, metodo = 'GET', dados, id) {
    if (!API.startsWith('https://')) throw new Error('Configure a URL do MockAPI em js/app.js.');
    const url = API.replace(/\/$/, '') + '/' + recurso + (id ? '/' + encodeURIComponent(id) : '');
    const opcoes = {method: metodo};
    if (dados !== undefined) {
        opcoes.headers = {'Content-Type': 'application/json'};
        opcoes.body = JSON.stringify(dados);
    }
    const resposta = await fetch(url, opcoes);
    if (!resposta.ok) throw new Error('Falha na API: HTTP ' + resposta.status);
    return resposta.status === 204 ? null : resposta.json();
}

async function carregar() {
    const dados = await Promise.all([requisicao('veiculos'), requisicao('entregas')]);
    if (!dados.every(Array.isArray)) throw new Error('A API não retornou listas válidas.');
    [veiculos, entregas] = dados;
    carregado = true;
    renderizarVeiculos(); renderizarEntregas(); preencherSelect(); atualizarDashboard();
}

async function executar(acao) {
    if (ocupado) return;
    ocupado = true;
    document.querySelectorAll('button').forEach(b => b.disabled = true);
    try { await acao(); }
    catch (erro) { mensagem(erro.message, true); }
    finally { ocupado = false; document.querySelectorAll('button').forEach(b => b.disabled = false); }
}

function elemento(tag, texto, classe) {
    const el = document.createElement(tag);
    if (texto !== undefined) el.textContent = texto;
    if (classe) el.className = classe;
    return el;
}
function botao(texto, classe, acao) {
    const b = elemento('button', texto, classe); b.type = 'button'; b.addEventListener('click', acao); return b;
}
function placaVeiculo(id) { return veiculos.find(v => String(v.id) === String(id))?.placa || 'Veículo não encontrado'; }

function renderizarVeiculos() {
    const lista = $('listaVeiculos'); lista.replaceChildren();
    const busca = $('busca').value.toLowerCase();
    const filtrados = veiculos.filter(v => [v.placa, v.modelo, v.motorista, v.status].join(' ').toLowerCase().includes(busca));
    if (!filtrados.length) lista.append(elemento('p', 'Nenhum veículo encontrado.'));
    filtrados.forEach(v => {
        // Requisito do tema 6: manutenção recebe a classe .erro.
        const card = elemento('article', undefined, 'card');
        if (v.status === 'Manutenção') card.classList.add('erro');
        card.append(elemento('h3', v.placa), elemento('p', 'Modelo: ' + v.modelo), elemento('p', 'Motorista: ' + v.motorista), elemento('p', v.status, 'status' + (v.status === 'Em Trânsito' ? ' transito' : '')));
        const acoes = elemento('div', undefined, 'acoes');
        acoes.append(botao('Editar', 'secundario', () => editarVeiculo(v)), botao('Excluir', 'excluir', () => excluirVeiculo(v)));
        card.append(acoes); lista.append(card);
    });
}

// Tutorial 05: select e optgroup, agrupando veículos por situação.
function preencherSelect() {
    const select = $('veiculoId'), anterior = select.value;
    select.replaceChildren(new Option('Selecione um veículo', ''));
    statusFrota.forEach(status => {
        const grupo = document.createElement('optgroup'); grupo.label = status;
        veiculos.filter(v => v.status === status).forEach(v => grupo.append(new Option(v.placa + ' — ' + v.modelo, v.id)));
        if (grupo.children.length) select.append(grupo);
    });
    select.value = anterior;
}
function renderizarEntregas() {
    const lista = $('listaEntregas'), tabela = $('tabelaEntregas'); lista.replaceChildren(); tabela.replaceChildren();
    if (!entregas.length) lista.append(elemento('p', 'Nenhuma entrega cadastrada.'));
    entregas.forEach(e => {
        const card = elemento('article', undefined, 'card');
        card.append(elemento('h3', 'Entrega #' + e.id), elemento('p', 'Veículo: ' + placaVeiculo(e.veiculoId)), elemento('p', 'Valor da carga: ' + moeda(e.valor_carga)));
        // Requisito do tema 6: destino e prazo alinhados via Flexbox.
        const rodape = elemento('div', undefined, 'rodape-entrega');
        rodape.append(elemento('span', e.destino), elemento('strong', dataBR(e.prazo)));
        const acoes = elemento('div', undefined, 'acoes');
        acoes.append(botao('Editar', 'secundario', () => editarEntrega(e)), botao('Excluir', 'excluir', () => executar(async () => {
            if (!confirm('Excluir esta entrega?')) return;
            await requisicao('entregas', 'DELETE', undefined, e.id); if ($('entregaEdicao').value === String(e.id)) limparEntrega(); await carregar(); mensagem('Entrega excluída.');
        })));
        card.append(rodape, acoes); lista.append(card);
        const linha = elemento('tr'); [placaVeiculo(e.veiculoId), e.destino, moeda(e.valor_carga), dataBR(e.prazo)].forEach(t => linha.append(elemento('td', t))); tabela.append(linha);
    });
}
function limparVeiculo() { $('formVeiculo').reset(); $('veiculoEdicao').value = ''; $('tituloVeiculo').textContent = 'Cadastrar veículo'; }
function limparEntrega() { $('formEntrega').reset(); $('entregaEdicao').value = ''; $('tituloEntrega').textContent = 'Cadastrar entrega'; }
function editarVeiculo(v) {
    $('veiculoEdicao').value = v.id; ['placa','modelo','motorista','status'].forEach(c => $(c).value = v[c]); $('tituloVeiculo').textContent = 'Editar veículo'; $('formVeiculo').scrollIntoView(); $('placa').focus();
}
function editarEntrega(e) {
    $('entregaEdicao').value = e.id; ['veiculoId','destino','valor_carga'].forEach(c => $(c).value = e[c]); $('prazo').value = String(e.prazo).slice(0,10); $('tituloEntrega').textContent = 'Editar entrega'; $('formEntrega').scrollIntoView(); $('veiculoId').focus();
}
function excluirVeiculo(v) {
    executar(async () => {
        if (entregas.some(e => String(e.veiculoId) === String(v.id))) throw new Error('Exclua ou transfira as entregas vinculadas antes de remover o veículo.');
        if (!confirm('Excluir o veículo ' + v.placa + '?')) return;
        await requisicao('veiculos', 'DELETE', undefined, v.id); if ($('veiculoEdicao').value === String(v.id)) limparVeiculo(); await carregar(); mensagem('Veículo excluído.');
    });
}
$('placa').addEventListener('input', () => $('placa').value = $('placa').value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
$('formVeiculo').addEventListener('submit', evento => {
    evento.preventDefault(); executar(async () => {
        const id = $('veiculoEdicao').value;
        const dados = {placa: $('placa').value, modelo: $('modelo').value.trim(), motorista: $('motorista').value.trim(), status: $('status').value};
        if (!carregado) throw new Error('Carregue os dados antes de cadastrar.');
        if (!dados.modelo || !dados.motorista) throw new Error('Preencha modelo e motorista.');
        if (veiculos.some(v => v.placa === dados.placa && String(v.id) !== id)) throw new Error('Esta placa já está cadastrada.');
        await requisicao('veiculos', id ? 'PUT' : 'POST', dados, id); limparVeiculo(); await carregar(); mensagem('Veículo salvo com sucesso.');
    });
});
$('formEntrega').addEventListener('submit', evento => {
    evento.preventDefault(); executar(async () => {
        const id = $('entregaEdicao').value;
        const dados = {veiculoId: $('veiculoId').value, destino: $('destino').value.trim(), valor_carga: Number($('valor_carga').value), prazo: $('prazo').value};
        if (!dados.destino || !veiculos.some(v => String(v.id) === dados.veiculoId)) throw new Error('Informe um destino e um veículo válido.');
        await requisicao('entregas', id ? 'PUT' : 'POST', dados, id); limparEntrega(); await carregar(); mensagem('Entrega salva com sucesso.');
    });
});
$('cancelarVeiculo').addEventListener('click', limparVeiculo);
$('cancelarEntrega').addEventListener('click', limparEntrega);
$('busca').addEventListener('input', renderizarVeiculos);

// Tutorial 13: mapeamento de dados e configuração dos gráficos.
function atualizarDashboard() {
    const quantidades = statusFrota.map(s => veiculos.filter(v => v.status === s).length);
    $('total').textContent = veiculos.length; $('disponiveis').textContent = quantidades[0]; $('transito').textContent = quantidades[1]; $('manutencao').textContent = quantidades[2];
    $('totalEntregas').textContent = entregas.length; $('totalCarga').textContent = moeda(entregas.reduce((s,e) => s + Number(e.valor_carga || 0), 0));
    if (typeof echarts === 'undefined') return;
    graficoFrota = graficoFrota || echarts.init($('graficoFrota'));
    graficoCarga = graficoCarga || echarts.init($('graficoCarga'));
    graficoFrota.setOption({tooltip:{trigger:'item'}, legend:{bottom:0}, color:['#16a34a','#2563eb','#dc2626'], series:[{type:'pie',radius:['35%','65%'],center:['50%','44%'],data:statusFrota.map((nome,i)=>({name:nome,value:quantidades[i]}))}]});
    const destinos = [...new Set(entregas.map(e => e.destino))];
    const valores = destinos.map(destino => entregas.filter(e => e.destino === destino).reduce((s,e)=>s+Number(e.valor_carga || 0),0));
    graficoCarga.setOption({tooltip:{trigger:'axis',valueFormatter:moeda},grid:{left:15,right:25,bottom:15,top:20,containLabel:true},xAxis:{type:'category',data:destinos,axisLabel:{rotate:30}},yAxis:{type:'value',axisLabel:{formatter:v=>'R$ '+v}},series:[{type:'bar',data:valores,itemStyle:{color:'#2563eb'}}]});
}
window.addEventListener('resize', () => { graficoFrota?.resize(); graficoCarga?.resize(); });
function atualizar() { executar(async () => { await carregar(); mensagem('Dados atualizados às ' + new Date().toLocaleTimeString('pt-BR') + (typeof echarts === 'undefined' ? ' — biblioteca de gráficos indisponível.' : '')); }); }
$('atualizar').addEventListener('click', atualizar);
atualizar();
// Consulta periódica: simulação de monitoramento em tempo real.
setInterval(() => { if (carregado && !$('veiculoEdicao').value && !$('entregaEdicao').value && !document.activeElement.closest('form')) atualizar(); }, 30000);
