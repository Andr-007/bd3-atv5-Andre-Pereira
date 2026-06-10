const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { 
    collection, 
    addDoc, 
    getDocs, 
    doc, 
    deleteDoc,
    Timestamp 
} = require('firebase/firestore');

const db = require('./firebase');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Libera acesso aos arquivos da pasta public
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

// Nome da coleção exigida na atividade
const COLECAO_ALUNOS = 'BD3-NoSQL-Firestore';

io.on('connection', async (socket) => {
    console.log('Cliente conectado ao sistema de alunos');

    // Função interna para buscar e estruturar os alunos do Firestore
    async function listarAlunos() {
        const querySnapshot = await getDocs(collection(db, COLECAO_ALUNOS));
        let alunos = [];
        querySnapshot.forEach((doc) => {
            let dados = doc.data();
            
            // BÔNUS: Converte Timestamp do Firestore para milissegundos (facilita o envio via Socket)
            let dataNasciMs = dados.data_nascimento instanceof Timestamp 
                ? dados.data_nascimento.toMillis() 
                : dados.data_nascimento;

            alunos.push({
                id: doc.id,
                nome: dados.nome,
                rm: dados.rm,
                data_nascimento: dataNasciMs
            });
        });
        return alunos;
    }

    // Envia a lista atual de alunos assim que a página é carregada
    socket.emit('listaAlunos', await listarAlunos());

    // INSERIR ALUNO
    socket.on('inserirAluno', async (dadosAluno) => {
        // BÔNUS: Tratando a string de data vinda do input para salvar como Timestamp nativo
        const dataFormatada = new Date(dadosAluno.data_nascimento);

        const novoAluno = {
            nome: dadosAluno.nome,
            rm: dadosAluno.rm,
            data_nascimento: Timestamp.fromDate(dataFormatada) 
        };

        await addDoc(collection(db, COLECAO_ALUNOS), novoAluno);

        // Notifica e envia a lista atualizada para TODOS os clientes conectados
        io.emit('listaAlunos', await listarAlunos());
    });

    // EXCLUIR ALUNO
    socket.on('excluirAluno', async (idAluno) => {
        const docRef = doc(db, COLECAO_ALUNOS, idAluno);
        await deleteDoc(docRef);

        // Atualiza a lista de todos após a exclusão
        io.emit('listaAlunos', await listarAlunos());
    });
});

server.listen(3000, () => {
    console.log('Servidor rodando em http://localhost:3000');
});