import { useEffect, useState } from 'react';
import GestorMenuItem from '../components/cards/GestorMenuItem';
import ButtonComp from '../components/ButtonComp';
import { Link } from 'react-router-dom';

export default function Gestor() {
    //pretendo receber um objeto e la tem 3 arrays
    const [availableMenu, setAvailableMenu] = useState({
        entradas: [],
        pratosPrincipais: [],
        sobremesas: [],
    });
    //constante que entrega a categoria ao componente do que listar
    const [tipoMenu, setTipoMenu] = useState([]);
    //guarda a chave da categoria ativa no menu.json
    const [categoriaAtiva, setCategoriaAtiva] = useState(null);
    //constante que mostra se o botão está ativo
    const [isActive, setIsActive] = useState();
    //guarda o prato clicado para abrir o formulário de edição
    const [pratoEmEdicao, setPratoEmEdicao] = useState(null);
    //campos preenchidos do formulário de edição, começa vazio
    const [formEdicao, setFormEdicao] = useState({
        id: null,
        nome: '',
        preco: '',
        categoria: 'entradas',
        imagem: '',
    });
    //arquivo opcional caso o gestor queira trocar a imagem
    const [arquivoNovaImagem, setArquivoNovaImagem] = useState(null);
    //feedback visual ao salvar ou falhar
    const [feedback, setFeedback] = useState('');
    const [salvando, setSalvando] = useState(false);

    //guardar os arrays pra enviar pro componente
    let entradas = availableMenu.entradas;
    let pratosPrincipais = availableMenu.pratosPrincipais;
    let sobremesas = availableMenu.sobremesas;

    //ao clicar no botao envia a chave da categoria para o ativo e manda o array correspondente
    function handleOnClick(categoriaKey, active) {
        setIsActive(active);
        setCategoriaAtiva(categoriaKey);
        setTipoMenu(availableMenu[categoriaKey] ?? []);
    }

    //carregar o menu da API
    useEffect(() => {
        fetch('http://localhost:3000/menu')
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Erro HTTP ${response.status}`);
                }
                return response.json();
            })
            .then((resData) => {
                const menuCarregado = resData.menu ?? {
                    entradas: [],
                    pratosPrincipais: [],
                    sobremesas: [],
                };
                setAvailableMenu(menuCarregado);
                if (categoriaAtiva) {
                    setTipoMenu(menuCarregado[categoriaAtiva] ?? []);
                }
            })
            .catch((err) => {
                console.warn(err.message);
            });
    }, [categoriaAtiva]);

    //preenche o formulário sempre que o gestor clica num prato
    useEffect(() => {
        if (!pratoEmEdicao) return;//se n há nenhum prato selecionado n faz nada

        //prenche com os dados do prato atual
        setFormEdicao({
            id: pratoEmEdicao.id,
            nome: pratoEmEdicao.nome ?? '',
            preco: pratoEmEdicao.preco ?? '',
            categoria: categoriaAtiva ?? 'entradas',
            imagem: pratoEmEdicao.imagem ?? '',
        });
        //limpa o inputfile pra nao reaproveitar a imagem usada anteriormente
        setArquivoNovaImagem(null);
        setFeedback('');//apaga mensagens de erro ou sucesso do topo.
    }, [pratoEmEdicao, categoriaAtiva]); //react só roda o effect se o prato é selecioando ou a categoria ativa mudar

    //abre o formulário com os dados do prato selecionado
    function handleSelecionarPratoParaEditar(item) {
        setPratoEmEdicao(item);
    }

    //atualiza os dados do prato na api usando put
    async function handleSalvarEdicao(event) {
        event.preventDefault();
        if (!formEdicao.id) return;

        setSalvando(true);
        setFeedback('');

        try {
            let imagemFinal = formEdicao.imagem;

            //se o gestor escolheu uma nova foto, faz o upload antes do PUT
            if (arquivoNovaImagem) {
                const formData = new FormData();
                //monta um FormData com a chave imagem e faz um POST
                formData.append('imagem', arquivoNovaImagem);

                //envia a nova imagem via post pra processar usando o multer e salar
                const resUpload = await fetch('http://localhost:3000/upload-menu-image', {
                    method: 'POST',
                    body: formData,
                });
                //pega a resposta json da api para ler o caminho da imagem salva
                const dataUpload = await resUpload.json();

                //se falhar cai no catch
                if (!resUpload.ok || !dataUpload.imagem) {
                    throw new Error(dataUpload.message || 'Erro ao enviar nova imagem.');
                }
                //substitui a imagem antiga pelo novo caminho retornado 
                //pra poder usar o put
                imagemFinal = dataUpload.imagem;
            }

            //atualiza usando PUT
            const resposta = await fetch(`http://localhost:3000/menu/${formEdicao.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    categoria: formEdicao.categoria,
                    nome: formEdicao.nome,
                    preco: Number(formEdicao.preco),
                    imagem: imagemFinal,
                }),
            });

            const dadosAtualizados = await resposta.json();
            if (!resposta.ok) {
                throw new Error(dadosAtualizados.message || 'Erro ao atualizar prato.');
            }

            //recarrega o menu completo para refletir alterações e eventual troca de categoria
            const resMenu = await fetch('http://localhost:3000/menu');
            const dataMenu = await resMenu.json();
            const menuAtualizado = dataMenu.menu ?? availableMenu;

            setAvailableMenu(menuAtualizado);
            if (categoriaAtiva) {
                setTipoMenu(menuAtualizado[categoriaAtiva] ?? []);
            }

            setPratoEmEdicao(null);
            setFeedback('Prato atualizado com sucesso!');
        } catch (err) {
            console.warn(err.message);
            setFeedback(err.message || 'Não foi possível atualizar o prato.');
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="container">
            {Boolean(feedback) && (
                <div className="alert alert-info py-2 px-3 mt-3 mb-2 text-center" role="alert">
                    {feedback}
                </div>
            )}

            <div className="category-tabs">
                <ButtonComp
                    functionForClick={() => handleOnClick('entradas', 'entradas')}
                    isActive={isActive == 'entradas'}
                >
                    Entradas
                </ButtonComp>
                <ButtonComp
                    functionForClick={() => handleOnClick('pratosPrincipais', 'principais')}
                    isActive={isActive == 'principais'}
                >
                    Pratos principais
                </ButtonComp>
                <ButtonComp
                    functionForClick={() => handleOnClick('sobremesas', 'sobremesas')}
                    isActive={isActive == 'sobremesas'}
                >
                    Sobremesas
                </ButtonComp>
            </div>

            <div className="d-flex justify-content-start my-3">
                <Link to="/gestor/novo">
                    <ButtonComp>Novo Prato</ButtonComp>
                </Link>
            </div>

            {/* Formulário de edição carregado ao clicar num prato */}
            {pratoEmEdicao && (
                <form
                    onSubmit={handleSalvarEdicao}
                    className="card p-3 mb-4 shadow-sm"
                    style={{ color: '#1f1d1a' }}
                >
                    <h5 className="mb-3">Editar prato #{formEdicao.id}</h5>

                    <div className="row g-3">
                        <div className="col-12 col-md-5">
                            <label className="form-label">Nome</label>
                            <input
                                type="text"
                                className="form-control"
                                value={formEdicao.nome}
                                onChange={(e) =>
                                    setFormEdicao((prev) => ({ ...prev, nome: e.target.value }))
                                }
                                required
                            />
                        </div>

                        <div className="col-12 col-md-3">
                            <label className="form-label">Preço (€)</label>
                            <input
                                type="number"
                                step="0.01"
                                className="form-control"
                                value={formEdicao.preco}
                                onChange={(e) =>
                                    setFormEdicao((prev) => ({ ...prev, preco: e.target.value }))
                                }
                                required
                            />
                        </div>

                        <div className="col-12 col-md-4">
                            <label className="form-label">Categoria</label>
                            <select
                                className="form-select"
                                value={formEdicao.categoria}
                                onChange={(e) =>
                                    setFormEdicao((prev) => ({ ...prev, categoria: e.target.value }))
                                }
                            >
                                <option value="entradas">Entradas</option>
                                <option value="pratosPrincipais">Pratos principais</option>
                                <option value="sobremesas">Sobremesas</option>
                            </select>
                        </div>

                        <div className="col-12">
                            <label className="form-label">Nova imagem (opcional)</label>
                            <input
                                type="file"
                                accept="image/*"
                                className="form-control"
                                onChange={(e) =>
                                    setArquivoNovaImagem(e.target.files?.[0] ?? null)
                                }
                            />
                        </div>
                    </div>

                    <div className="d-flex gap-2 mt-3">
                        <button
                            type="submit"
                            className="btn btn-success"
                            disabled={salvando}
                        >
                            {salvando ? 'A guardar...' : 'Guardar alterações (PUT)'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setPratoEmEdicao(null)}
                            disabled={salvando}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            )}

            <GestorMenuItem
                menu={tipoMenu}
                titulo="Menu do restaurante"
                fallbackText="Escolha um tipo de prato para exibir."
                onSelectMenu={handleSelecionarPratoParaEditar}
            />
        </div>
    );
}