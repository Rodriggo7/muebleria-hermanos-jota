import { Link, NavLink, Outlet } from 'react-router-dom';
import styles from './AdminLayout.module.css';

function AdminLayout() {
  return (
    <main className={styles.admin}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>HERMANOS JOTA</span>
          <h1 className={styles.title}>Panel de administración</h1>
          <p className={styles.subtitle}>
            Gestioná los productos de tu tienda.
          </p>
        </div>

        <nav
          className={styles.navigation}
          aria-label="Navegación de administración"
        >
          <NavLink
            to="/admin/productos"
            end
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            Productos
          </NavLink>

          <NavLink
            to="/admin/productos/nuevo"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            Nuevo producto
          </NavLink>

          <Link to="/" className={styles.navLink}>
            ← Volver a la tienda
          </Link>
        </nav>
      </header>

      <div className={styles.content}>
        <Outlet />
      </div>
    </main>
  );
}

export default AdminLayout;