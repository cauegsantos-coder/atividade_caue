function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarData(dataString) {
  if (!dataString) return "Não informada";
  const partes = dataString.split('-');
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function gerar(pdf = false, print = false) {
  // 1. Capturar e preencher dados gerais
  document.getElementById('outCliente').textContent = document.getElementById('inCliente').value || "Consumidor Final";
  document.getElementById('outDoc').textContent = document.getElementById('inDoc').value || "Não informado";
  document.getElementById('outData').textContent = formatarData(document.getElementById('inData').value);
  document.getElementById('outValidade').textContent = document.getElementById('inValidade').value || "15";
  document.getElementById('outPagamento').textContent = document.getElementById('inPagamento').value || "À vista";
  document.getElementById('outEmissor').textContent = document.getElementById('inEmissor').value || "Equipe Nexus";
  document.getElementById('outObs').textContent = document.getElementById('inObs').value || "Sem observações adicionais.";

  // 2. Processar os até 8 itens da tabela
  const tabelaSaida = document.getElementById('outItens');
  tabelaSaida.innerHTML = ""; // Limpa a tabela antes de gerar
  let totalGeral = 0;
  let itensPreenchidos = 0;

  for (let i = 1; i <= 8; i++) {
    const desc = document.getElementById(`desc${i}`).value;
    const qtd = parseFloat(document.getElementById(`qtd${i}`).value);
    const val = parseFloat(document.getElementById(`val${i}`).value);

    // Se o campo descrição foi preenchido, adiciona a linha no documento
    if (desc.trim() !== "") {
      itensPreenchidos++;
      const qtdFinal = isNaN(qtd) ? 1 : qtd; // Assume 1 se não preencher quantidade
      const valFinal = isNaN(val) ? 0 : val;
      const totalItem = qtdFinal * valFinal;
      totalGeral += totalItem;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${desc}</td>
        <td>${qtdFinal}</td>
        <td>${formatarMoeda(valFinal)}</td>
        <td><strong>${formatarMoeda(totalItem)}</strong></td>
      `;
      tabelaSaida.appendChild(tr);
    }
  }

  // Tratamento caso nenhum item seja adicionado
  if (itensPreenchidos === 0) {
    tabelaSaida.innerHTML = `<tr><td colspan="4" style="text-align:center;">Nenhum item adicionado ao orçamento.</td></tr>`;
  }

  // Preencher total geral
  document.getElementById('outTotalGeral').textContent = formatarMoeda(totalGeral);

  // 3. Exibir na tela
  const relatorio = document.getElementById('relatorio');
  relatorio.style.visibility = 'visible';
  relatorio.style.position = 'relative';

  // 4. Executar ação solicitada (PDF ou Imprimir)
  if (pdf) {
    const opt = {
      margin:       10,
      filename:     'Orcamento_Comercial.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(relatorio).save();
  } else if (print) {
    window.print();
  }
}