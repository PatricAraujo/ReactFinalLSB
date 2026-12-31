import { useEffect, useState } from 'react'
import GestorMenuItem from '../components/cards/GestorMenuItem'
import ButtonComp from '../components/ButtonComp'
import { useLocation } from 'react-router-dom';
import { addUserOrderItem, removeUserOrderItem } from '../http';
import { useAuth } from "../contexts/AuthContext";
import { Link } from 'react-router-dom';

export default function Clientes() {
    //mensagem vinda de navegação (se vier)
    const location = useLocation();
    const message = location.state?.message;

    //Auth primeiro, para estar disponível nos hooks abaixo
    const { user } = useAuth();
    //pretendo receber um objeto e la tem 3 arrayas
    const [availableMenu, setAvailableMenu] = useState({ entradas: [], pratosPrincipais: [], sobremesas: [], });
    //constante que entrega a categoria ao componente do que listar
    const [tipoMenu, setTipoMenu] = useState([]);
    //constante que guarda o nome da categoria ativa (para manter atualizado ao adicionar/remover)
    const [categoriaAtiva, setCategoriaAtiva] = useState(null);
    //constante que entrega se o botão está ativo
    const [isActive, setIsActive] = useState();
    //pedidos ativos selecionados pelo utilizador (pendentes e em confecção)
    const [userOrders, setUserOrders] = useState([]);

    //guardar os arrays pra enviar pro componente
    let entradas = availableMenu.entradas;
    let pratosPrincipais = availableMenu.pratosPrincipais;
    let sobremesas = availableMenu.sobremesas;

    // ao clicar no botao envia a string para o ativo e comparar e retornar true/false, e manda o tipo dos arrays
    function handleOnClick(categoriaKey, active) {
        setIsActive(active);
        setCategoriaAtiva(categoriaKey);
        setTipoMenu(availableMenu[categoriaKey] ?? []);
    }

    //carregamento do selecionado do user (equivalente ao /user-places no Holidays)
    useEffect(() => {
        fetch("http://localhost:3000/user-order")
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Erro HTTP ${response.status}`);
                }
                return response.json();
            })
            .then((resData) => {
                // suporta tanto array direto quanto { orders: [...] }
                //se já for um array, usa resData. Se nao for, tenta pegar o resData.orders, se vier null, entao usa array vazio
                //filtra para aparecerem os pedidos ativos do cliente (pendente ou em confecção)
                const orders = Array.isArray(resData) ? resData : (resData.orders ?? []);
                //primeiro tenta pegar user.name, se não existir, tenta user.username, se nenhum existir, usa texto vazio
                //tava dando um erro de Cannot read properties of null, entao tive que colocar assim
                const usuarioAtual = user?.name ?? user?.username ?? "";
                // Cria a lista de pratos ativos do user
                // percorrendo cada orders e filtrando pendentes e em confecção
                const ativosDoUsuario = orders.filter((item) => {
                    const estadoAtual = item.status ?? "pendente";
                    return (
                        (estadoAtual === "pendente" || estadoAtual === "em confecção") &&
                        item.clienteNome === usuarioAtual
                    );
                });
                //mando pra atualizar o userOrders com a lista filtrada
                setUserOrders(ativosDoUsuario);
                console.log(resData);
            })
            .catch((err) => {
                console.warn(err.message);
            });
    }, [user?.name, user?.username]);//só volta a fazer o effect se o user mudar

    //carregar o menu da API
    useEffect(() => {
        fetch("http://localhost:3000/menu")
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Erro HTTP ${response.status}`);
                }
                return response.json();
            })
            .then((resData) => {
                const menuData = resData.menu ?? {
                    entradas: [],
                    pratosPrincipais: [],
                    sobremesas: [],
                };
                setAvailableMenu(menuData);
                if (categoriaAtiva) {
                    setTipoMenu(menuData[categoriaAtiva] ?? []);
                }
            })
            .catch((err) => {
                console.warn(err.message);
            });
    }, [categoriaAtiva]);

    //-------------------------------------------------------------------------------------//
    // atualizar dados visualmente de acordo com o que o user selecionou
    function updateVisualUserOrders(selectedItem) {
        // guarda userOrders ou vazio(inicial)
        const prevOrders = userOrders || [];
        const clienteNome = user?.name ?? user?.username ?? "Consumidor";

        // se o id selecionado já estiver ativo (pendente ou em confecção) pelo mesmo cliente, então para
        if (
            prevOrders.some((item) => {
                const estadoAtual = item.status ?? "pendente";
                return (
                    item.id === selectedItem.id &&
                    (item.clienteNome ?? "Consumidor") === clienteNome &&
                    (estadoAtual === "pendente" || estadoAtual === "em confecção")
                );
            })
        ) {
            return;
        }

        const orderItem = {
            ...selectedItem,
            clienteNome,
            status: "pendente",
        };

        // senão tiver sido selecionado guarda o novo selecionado e atualiza o array
        const updatedOrders = [orderItem, ...prevOrders];
        // atualiza visualmente
        setUserOrders(updatedOrders);

        // atualiza dados na api,
        // para que quando eu faça refresh ele carregue os dados guardados
        addUserOrderItem(clienteNome, selectedItem).catch((err) => {
            console.warn(err.message);
        });
    }

    //funcao que remove o item do pedido
    function removeOrder(orderToDelete) {
        //não permite remover se o item já estiver em confecção na cozinha
        if ((orderToDelete.status ?? "pendente") === "em confecção") {
            return;
        }

        const clienteNome = user?.name ?? user?.username ?? "Consumidor";
        //o filter percorre o array e devolve uma lista nova APENAS com os itens com id diferente do clicado
        const updatedOrders = userOrders.filter((item) => item.id !== orderToDelete.id);

        //atualiza visualmente
        setUserOrders(updatedOrders);

        //remove o item na api
        removeUserOrderItem(clienteNome, orderToDelete.id).catch((err) => {
            console.warn(err.message);
        });
    }

    return (
        <div className="container">
            {Boolean(message) &&
                <div className="alert alert-success py-2 px-3 mt-2 mb-3 text-center" role="alert">{message}</div>}

            <div className="category-tabs">
                <ButtonComp functionForClick={() => handleOnClick("entradas", "entradas")} isActive={isActive == "entradas"}>Entradas</ButtonComp>
                <ButtonComp functionForClick={() => handleOnClick("pratosPrincipais", "principais")} isActive={isActive == "principais"}>Pratos principais</ButtonComp>
                <ButtonComp functionForClick={() => handleOnClick("sobremesas", "sobremesas")} isActive={isActive == "sobremesas"}>Sobremesas</ButtonComp>
            </div>
            <div className="d-flex justify-content-start my-3">
                <Link to="/">
                    <ButtonComp>Acompanhar pedido</ButtonComp>
                </Link>
            </div>

            {/* Itens selecionados pelo user (equivalente a Lugares Escolhidos) */}
            <GestorMenuItem
                menu={userOrders}
                title='Seu pedido'
                fallbackText='Você ainda não escolheu nenhum item!'
                onSelectMenu={removeOrder}
            />

            {/* Menu da categoria selecionada */}
            <GestorMenuItem
                menu={tipoMenu}
                title='Menu do restaurante'
                fallbackText='Inicie seu pedido clicando nas categorias acima.'
                onSelectMenu={updateVisualUserOrders}
            />
        </div>
    )
}