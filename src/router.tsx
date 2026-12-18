import { Navigate, Outlet, createBrowserRouter } from 'react-router-dom';
import HomePage from './pages/home-page';

export const router = createBrowserRouter([
  {
    element: <Outlet />,
    path: '/',
    errorElement: (
      <main className="page">
        <section className="surface app-error" role="alert">
          <img src="/favicon.svg" width="44" height="44" alt="" />
          <h1>Не вдалося відкрити графік</h1>
          <p>Оновіть сторінку або перевірте графік на сайті YASNO.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Спробувати ще раз
          </button>
          <a href="https://static.yasno.ua/dnipro/outages">Перейти до YASNO</a>
        </section>
      </main>
    ),
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
