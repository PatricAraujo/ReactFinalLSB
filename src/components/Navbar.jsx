import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout(); // remove 'user' do localStorage e zera o estado
        navigate("/login", { replace: true });
    }

    return (
        <nav className="navbar navbar-expand-xl navbar-dark bg-dark border-bottom border-secondary sticky-top">
            <div className="container-fluid px-3 px-lg-4">
                <Link className="navbar-brand fw-bold me-3" to="/">
                    Restaurante React
                </Link>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#mainNavbar"
                    aria-controls="mainNavbar"
                    aria-expanded="false"
                    aria-label="Alternar navegação"
                >
                    <span className="navbar-toggler-icon" />
                </button>

                <div className="collapse navbar-collapse" id="mainNavbar">
                    <ul className="navbar-nav align-items-xl-center gap-2 gap-xl-3 ms-auto">
                        <li className="nav-item">
                            <Link className="nav-link text-light" to="/">Homepage</Link>
                        </li>

                        {user?.role === "consumidor" && (
                            <li className="nav-item">
                                <Link className="nav-link text-light" to="/clientes">Menu</Link>
                            </li>
                        )}

                        {user?.role === "gestor" && (
                            <li className="nav-item">
                                <Link className="nav-link text-light" to="/gestor">Gestão</Link>
                            </li>
                        )}

                        {user?.role === "cozinha" && (
                            <li className="nav-item">
                                <Link className="nav-link text-light" to="/cozinha">Cozinha</Link>
                            </li>
                        )}

                        {user ? (
                            <>
                                <li className="nav-item text-secondary small">
                                    {user.name} ({user.role})
                                </li>
                                <li className="nav-item">
                                    <button
                                        type="button"
                                        className="btn btn-outline-light btn-sm"
                                        onClick={handleLogout}
                                    >
                                        Logout
                                    </button>
                                </li>
                            </>
                        ) : (
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link text-light" to="/register">Registo</Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="btn btn-primary btn-sm" to="/login">Login</Link>
                                </li>
                            </>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
}