import { Link, NavLink } from 'react-router';
import './Header.css';
import { ROUTES, NAV_ITEMS } from '../../routes';
import { SearchBar } from '../search-bar/SearchBar';
import { useBurgerMenu } from '../../hooks/useBurgerMenu';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { calculateTotalQuantity } from '../../features/cart/cart-utils';

export function Header() {
  const { isOpen, toggle, close, burgerRef, menuRef } = useBurgerMenu();

  const cartCount = useSelector((state: RootState) => calculateTotalQuantity(state.cart.items));

  return (
    <header className="header">
      <div className="container header__container">
        <div className="header__top">
          <div className="header__logo-wrapper">
            <Link className="header__logo" to={ROUTES.CATALOG}>
              GRATY.BY
            </Link>

            <div className="header__menu-wrapper">
              <Link
                className="header__menu-text"
                to={ROUTES.CART}
                aria-label={`Корзина, товаров: ${cartCount}`}
              >
                Корзина
                {cartCount > 0 && <span className="header__cart-count">{cartCount}</span>}
              </Link>
            </div>
          </div>

          <button
            className={`header__burger${isOpen ? ' on' : ''}`}
            type="button"
            aria-label={isOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={isOpen}
            aria-controls="main-nav"
            onClick={toggle}
            ref={burgerRef}
          >
            <span className="header__burger-bar" />
            <span className="header__burger-bar" />
            <span className="header__burger-bar" />
          </button>

          <div className="header__search-bar">
            <SearchBar onSearch={() => {}} />
          </div>

          <nav
            id="main-nav"
            className={`header__nav${isOpen ? ' on' : ''}`}
            aria-label="Основная навигация"
            ref={menuRef}
          >
            <ul className="header__nav-list">
              {NAV_ITEMS.map(({ path, label }) => (
                <li key={path} className="header__nav-item">
                  <NavLink
                    to={path}
                    onClick={close}
                    className={({ isActive }) => (isActive ? 'active' : '')}
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
