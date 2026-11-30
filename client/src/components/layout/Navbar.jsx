
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../../hooks/useCart.js";
import { useAuth } from "../../hooks/useAuth.js";
import styles from "./Navbar.module.css";

const navLinkClass = ({ isActive }) =>
  isActive ? `${styles.navLink} ${styles.active}` : styles.navLink;

const NAV_LINKS = [
  { to: "/", label: "Inicio", end: true },
  { to: "/productos", label: "Productos" },
  { to: "/contacto", label: "Contacto" },
];

function UserIcon() {
  return (
    <svg className={styles.actionIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg className={styles.actionIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg className={styles.actionIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="9" cy="20" r="1.25" />
      <circle cx="18" cy="20" r="1.25" />
      <path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
    </svg>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { totalItems = 0 } = useCart() ?? {};
  const { user, logout } = useAuth() ?? {};

  const closeMenu = () => setIsOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout?.();
  };

  const links = user
    ? [
        ...NAV_LINKS,
        ...(user.role === "admin"
          ? [{ to: "/admin", label: "Admin" }]
          : []),
        { to: "/mis-pedidos", label: "Mis pedidos" },
      ]
    : NAV_LINKS;

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
          <Link to="/" className={styles.brand} onClick={closeMenu}>
            <span className={styles.brandName}>Hermanos Jota</span>
          </Link>

          <nav
            id="navbar-menu"
            className={`${styles.nav}${isOpen ? ` ${styles.navOpen}` : ""}`}
            aria-label="Navegación principal"
          >
            <ul className={styles.navList}>
              {links.map(({ to, label, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={navLinkClass}
                    onClick={closeMenu}
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            className={`${styles.toggle}${isOpen ? ` ${styles.toggleOpen}` : ""}`}
            aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isOpen}
            aria-controls="navbar-menu"
            onClick={() => setIsOpen((open) => !open)}
          >
            <span className={styles.toggleBar} aria-hidden="true" />
          </button>

          <div className={styles.actions}>
            {user ? (
              <>
                <NavLink
                  to="/perfil"
                  className={styles.actionLink}
                  onClick={closeMenu}
                  aria-label="Mi cuenta"
                >
                  <UserIcon />
                  <span className={styles.actionText}>Mi cuenta</span>
                </NavLink>

                <button
                  type="button"
                  className={styles.actionLink}
                  onClick={handleLogout}
                  aria-label="Salir"
                >
                  <LogoutIcon />
                  <span className={styles.actionText}>Salir</span>
                </button>
              </>
            ) : (
              <NavLink
                to="/login"
                className={styles.actionLink}
                onClick={closeMenu}
                aria-label="Ingresar"
              >
                <UserIcon />
                <span className={styles.actionText}>Ingresar</span>
              </NavLink>
            )}

            <NavLink
              to="/carrito"
              className={styles.actionLink}
              onClick={closeMenu}
              aria-label={`Carrito, ${totalItems} ${totalItems === 1 ? "producto" : "productos"}`}
            >
              <CartIcon />
              <span
                className={`${styles.cartCount}${totalItems === 0 ? ` ${styles.cartCountEmpty}` : ""}`}
                aria-hidden="true"
              >
                {totalItems}
              </span>
            </NavLink>
          </div>
        </div>
      </header>

      {isOpen && (
        <div className={styles.backdrop} onClick={closeMenu} aria-hidden="true" />
      )}
    </>
  );
}
