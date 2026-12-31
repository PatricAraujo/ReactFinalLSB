import './App.css'
import { AuthProvider } from "./contexts/AuthContext";
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import FrontOffice from './layouts/FrontOffice'
import ProtectedRoute from './layouts/ProtectedRoute'
import ErrorPage from './components/ErrorPage'
import Home from './pages/Home'
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import Clientes from './pages/Clientes'
import Gestor from './pages/Gestor'
import Cozinha from './pages/Cozinha'
import Novo from './pages/Novo'

const routes = createBrowserRouter([
  {
    path: '/',
    element: <FrontOffice />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      {
        path: "/nao-autorizado",
        element: (
          <div className="container py-5 text-center">
            <h2>Acesso não autorizado</h2>
            <p>Não tens permissão para aceder a esta página.</p>
          </div>
        ),
      },

      // Consumidor
      {
        element: <ProtectedRoute allowedRoles={["consumidor"]} />,
        children: [
          { path: "/clientes", element: <Clientes /> },
        ],
      },

      // Gestor
      {
        element: <ProtectedRoute allowedRoles={["gestor"]} />,
        children: [
          { path: "/gestor", element: <Gestor /> },
          { path: "/gestor/novo", element: <Novo /> },
        ],
      },

      // Cozinha
      {
        element: <ProtectedRoute allowedRoles={["cozinha"]} />,
        children: [
          { path: "/cozinha", element: <Cozinha /> },
        ],
      },
    ],
  },
])

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={routes} />
    </AuthProvider>
  )
}

export default App