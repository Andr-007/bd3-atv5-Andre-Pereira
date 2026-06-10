const socket = io();

// Manipulação do Modal (Baseado no seu código de exemplo)
let btn = document.getElementById('btn_post');
let modal = document.getElementById("myModal");
let span = document.getElementsByClassName("close")[0];

btn.addEventListener('click', function (event) {
    event.preventDefault();
    modal.style.display = "block";
});

span.addEventListener('click', function(event){
    modal.style.display = "none";
});

// LISTAR E RENDERIZAR OS CARDS DOS ALUNOS
function renderizarAlunos(alunos) {
    const container = $('#lista_alunos_cards');
    container.empty(); // Limpa antes de renderizar para não duplicar

    if (alunos.length === 0) {
        container.append('<p style="text-align:center; color:#888;">Nenhum aluno cadastrado no Firestore.</p>');
        return;
    }

    alunos.forEach(aluno => {
        // Reconverte os milissegundos para uma data legível PT-BR ignorando fuso horário incorreto
        const dataFormatada = new Date(aluno.data_nascimento).toLocaleDateString('pt-BR', {timeZone: 'UTC'});

        container.append(`
            <div class="post_container" style="border: 1px solid #ddd; padding: 15px; margin-bottom: 12px; border-radius: 5px; background: #fafafa;">
                <h3>${aluno.nome}</h3>
                <p><strong>RM:</strong> ${aluno.rm}</p>
                <p><strong>Nascimento:</strong> ${dataFormatada}</p>
                <br>
                <button class="btn-excluir" data-id="${aluno.id}" style="background-color: #d9534f; color: white; border: none; padding: 6px 12px; cursor: pointer; border-radius: 4px;">
                    Excluir Aluno
                </button>
            </div>
        `);
    });
}

// Escuta o evento do servidor enviando a lista
socket.on('listaAlunos', function(alunos){
    renderizarAlunos(alunos);
});

// INSERIR (Enviar dados do formulário)
$('#frm_aluno').submit(function(event){
    event.preventDefault();

    let nome = $('#txt_nome').val();
    let rm = $('#txt_rm').val();
    let data_nascimento = $('#txt_data_nasci').val(); // Pega a string YYYY-MM-DD

    if(nome.length && rm.length && data_nascimento.length){
        let alunoObject = {
            nome: nome,
            rm: rm,
            data_nascimento: data_nascimento
        };

        // Envia para o servidor
        socket.emit('inserirAluno', alunoObject);

        // Limpa campos e fecha janela modal
        $('#txt_nome').val('');
        $('#txt_rm').val('');
        $('#txt_data_nasci').val('');
        modal.style.display = "none";
    }
});

// EXCLUIR (Disparado ao clicar no botão dinâmico de exclusão)
$('#lista_alunos_cards').on('click', '.btn-excluir', function() {
    let idAluno = $(this).attr('data-id');
    if(confirm("Tem certeza que deseja deletar este aluno da coleção do Firestore?")) {
        socket.emit('excluirAluno', idAluno);
    }
});