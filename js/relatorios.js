let cadastros = JSON.parse(localStorage.getItem("cadastros")) || [];

function renderTabela(lista = cadastros) {
  const tabela = document.getElementById("tabela-relatorios");
  tabela.innerHTML = "";

  lista.forEach((cadastro, index) => {
    if (!cadastro.id) {
      cadastro.id = index + 1;
    }

    const statusAtual = cadastro.status || "Pendente";

    const row = tabela.insertRow();
    row.innerHTML = `
      <td><img class="child-photo" src="${cadastro.foto}" alt="Foto"></td>
      <td>${cadastro.nome}</td>
      <td>${cadastro.dataCadastro || "Não informado"}</td>
      <td>
        <select onchange="alterarStatus(${index}, this.value)">
          <option value="Ativo" ${statusAtual === "Ativo" ? "selected" : ""}>Ativo</option>
          <option value="Em andamento" ${statusAtual === "Em andamento" ? "selected" : ""}>Em andamento</option>
          <option value="Concluído" ${statusAtual === "Concluído" ? "selected" : ""}>Concluído</option>
          <option value="Pendente" ${statusAtual === "Pendente" ? "selected" : ""}>Pendente</option>
        </select>
      </td>
      <td>${cadastro.id}</td>
      <td>
        <button class="btn-excluir" onclick="excluirCadastro(${index})">Excluir</button>
        <button class="btn-editar" onclick="editarCadastro(${index})">Editar</button>
      </td>
    `;
  });

  localStorage.setItem("cadastros", JSON.stringify(cadastros));
}

function alterarStatus(index, novoStatus) {
  cadastros[index].status = novoStatus;
  localStorage.setItem("cadastros", JSON.stringify(cadastros));
  renderTabela();
}

function pesquisarCadastro() {
  const pesquisa = document.getElementById("pesquisa").value.toLowerCase();
  const filtrados = cadastros.filter(c => c.nome.toLowerCase().includes(pesquisa));
  renderTabela(filtrados);
}

function abrirModal(index) {
  const cadastro = cadastros[index];
  document.getElementById("modal-detalhes").innerHTML = `
    <h3>${cadastro.nome}</h3>
    <p><strong>Data de Nascimento:</strong> ${cadastro.dataNascimento || 'Não informado'}</p>
    <p><strong>Gênero:</strong> ${cadastro.genero || 'Não informado'}</p>
    <p><strong>Comorbidade:</strong> ${cadastro.comorbidade || 'Não informado'}</p>
    <p><strong>Escolaridade:</strong> ${cadastro.escolaridade || 'Não informado'}</p>
    <p><strong>Observações:</strong> ${cadastro.observacoes || 'Não informado'}</p>
    <img src="${cadastro.foto}" style="width: 100px; border-radius: 8px;" />
    <hr>
    <h4>Responsável</h4>
    <p><strong>Nome:</strong> ${cadastro.responsavel?.nome || "Não informado"}</p>
    <p><strong>Data de Nascimento:</strong> ${cadastro.responsavel?.dataNascimento || "Não informado"}</p>
    <p><strong>Gênero:</strong> ${cadastro.responsavel?.genero || "Não informado"}</p>
    <p><strong>Telefone:</strong> ${cadastro.responsavel?.telefone || "Não informado"}</p>
    <p><strong>Endereço:</strong> ${cadastro.responsavel?.endereco || "Não informado"}</p>
  `;
  document.getElementById("modal").style.display = "flex";
}

function fecharModal() {
  document.getElementById("modal").style.display = "none";
}

function excluirCadastro(index) {
  if (confirm("Tem certeza que deseja excluir este cadastro?")) {
    cadastros.splice(index, 1);
    localStorage.setItem("cadastros", JSON.stringify(cadastros));
    renderTabela();
  }
}

function editarCadastro(index) {
  window.location.href = `editar_crianca.html?id=${index}`;
}

renderTabela();
